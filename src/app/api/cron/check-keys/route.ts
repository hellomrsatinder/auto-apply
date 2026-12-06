import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { applyKeyCheckResult, checkApiKey } from "@/lib/sources/keyHealth";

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

  return NextResponse.json({ ok: true, checked: results.length, results });
}
