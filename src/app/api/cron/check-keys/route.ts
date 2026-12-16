import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { applyKeyCheckResult, checkApiKey } from "@/lib/sources/keyHealth";
import { testProviderKey, type EnrichmentProvider } from "@/lib/enrichment/providers";
import { sendDueFollowUps } from "@/lib/followUps";

export const maxDuration = 60;

// Runs once a day (separate from the scrape cron) so a key's
// active/exhausted status - and, for Apify keys, its real monthly
// renewal date - stays current even on days nothing gets scraped, and
// so the scrape cron always picks from freshly-checked keys.
export async function GET(request: Request) {
  const auth = request.headers.get("authorization");
  if (auth !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const runStartedAt = Date.now();
  const supabase = createAdminClient();
  const { data: keys, error } = await supabase.from("source_api_keys").select("id, api_key, sources(base_url)");
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const results: { id: string; ok: boolean; message: string }[] = [];
  for (const key of keys ?? []) {
    const source = Array.isArray(key.sources) ? key.sources[0] : key.sources;
    try {
      const result = await checkApiKey(key.api_key, source?.base_url ?? "");
      await applyKeyCheckResult(supabase, key.id, result);
      results.push({ id: key.id, ok: result.ok, message: result.message });
    } catch (err) {
      results.push({ id: key.id, ok: false, message: err instanceof Error ? err.message : "Check failed" });
    }
  }

  // Enrichment provider keys only ever get flagged reactively, when a
  // real lookup during a scrape happens to hit a dead key - which can
  // take days if few new companies show up. Piggyback the same cheap
  // auth-only check the admin "Test" button uses so a bad key surfaces
  // here instead, even on a day nothing gets scraped.
  const { data: providerKeys, error: providerError } = await supabase
    .from("provider_credentials")
    .select("id, provider, api_key")
    .eq("is_active", true);
  const providerResults: { id: string; provider: string; ok: boolean; detail: string }[] = [];
  if (!providerError) {
    for (const key of providerKeys ?? []) {
      try {
        const result = await testProviderKey(key.provider as EnrichmentProvider, key.api_key);
        if (!result.ok) {
          await supabase.from("provider_credentials").update({ is_active: false }).eq("id", key.id);
        }
        providerResults.push({ id: key.id, provider: key.provider, ok: result.ok, detail: result.detail });
      } catch (err) {
        providerResults.push({
          id: key.id,
          provider: key.provider,
          ok: false,
          detail: err instanceof Error ? err.message : "Check failed",
        });
      }
    }
  }

  // Follow-ups are scheduled days out, so once a day is plenty - appended
  // here instead of its own cron job (the Hobby plan already has two).
  // Bounded slice of the shared 60s maxDuration, same defensive pattern as
  // the scrape cron's alert/auto-apply matching steps.
  let followUps: { sent: number; cancelled: number } | { error: string };
  try {
    const followUpsDeadline = Math.min(runStartedAt + 55_000, Date.now() + 8_000);
    followUps = await sendDueFollowUps(followUpsDeadline);
  } catch (err) {
    followUps = { error: err instanceof Error ? err.message : "Follow-up send failed" };
  }

  return NextResponse.json({
    ok: true,
    checked: results.length,
    results,
    providerChecked: providerResults.length,
    providerResults,
    followUps,
  });
}
