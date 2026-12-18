import { createAdminClient } from "@/lib/supabase/admin";

export type KeyCheckResult = {
  ok: boolean;
  message: string;
  // null = leave the key's current status alone (ambiguous result -
  // a network hiccup or unrelated server error shouldn't flip it).
  newStatus: "active" | "exhausted" | null;
  // undefined = leave expires_at alone; null/string = set it.
  expiresAt?: string | null;
};

// Apify's free-tier accounts (what this project's rotation pool is
// built from) get a monthly USD credit that resets on a real,
// per-account cycle date - checking two cheap, read-only Apify
// endpoints tells us both the real renewal date and whether this
// key's credit is actually used up, instead of waiting to find out
// mid-scrape.
async function checkApifyKey(apiKey: string): Promise<KeyCheckResult> {
  try {
    const [meRes, usageRes] = await Promise.all([
      fetch(`https://api.apify.com/v2/users/me?token=${encodeURIComponent(apiKey)}`, { signal: AbortSignal.timeout(10_000) }),
      fetch(`https://api.apify.com/v2/users/me/usage/monthly?token=${encodeURIComponent(apiKey)}`, {
        signal: AbortSignal.timeout(10_000),
      }),
    ]);

    if (!meRes.ok) {
      return { ok: false, newStatus: "exhausted", message: `Key rejected by Apify (HTTP ${meRes.status})` };
    }
    if (!usageRes.ok) {
      return { ok: true, newStatus: null, message: `Key accepted, but usage check failed (HTTP ${usageRes.status})` };
    }

    const me = (await meRes.json()) as { data?: { plan?: { maxMonthlyUsageUsd?: number } } };
    const usage = (await usageRes.json()) as {
      data?: { usageCycle?: { endAt?: string }; monthlyServiceUsage?: Record<string, { amountAfterVolumeDiscountUsd?: number }> };
    };

    const limitUsd = me.data?.plan?.maxMonthlyUsageUsd;
    const expiresAt = usage.data?.usageCycle?.endAt ?? null;
    const services = usage.data?.monthlyServiceUsage ?? {};
    const usedUsd = Object.values(services).reduce((sum, s) => sum + (s?.amountAfterVolumeDiscountUsd ?? 0), 0);

    if (typeof limitUsd !== "number") {
      return { ok: true, newStatus: "active", message: "Key accepted (no usage cap on this plan)", expiresAt };
    }

    // Leave a small buffer - a single LinkedIn scrape run costs a few
    // cents, so "technically $0.01 left" should still count as exhausted.
    const exhausted = limitUsd - usedUsd <= 0.05;
    const renewsText = expiresAt ? new Date(expiresAt).toLocaleDateString() : "unknown";
    return {
      ok: !exhausted,
      newStatus: exhausted ? "exhausted" : "active",
      message: `$${usedUsd.toFixed(2)} of $${limitUsd.toFixed(2)} used this cycle (renews ${renewsText})`,
      expiresAt,
    };
  } catch (err) {
    return { ok: false, newStatus: null, message: err instanceof Error ? `Request failed: ${err.message}` : "Request failed" };
  }
}

// Indeed sources go through HasData, which authenticates via an
// `x-api-key` header against its own api.hasdata.com endpoint, not a
// Bearer token against the source's own (indeed.com) URL like the
// generic fallback assumes - so it needs the same per-provider
// special-casing as Apify above. HasData has no free/cheap
// "validate this key" endpoint, so this costs the same 10 credits as
// a real scrape call.
async function checkHasDataKey(apiKey: string): Promise<KeyCheckResult> {
  try {
    const res = await fetch("https://api.hasdata.com/scrape/indeed/listing?keyword=test&location=United+States", {
      headers: { "x-api-key": apiKey },
      signal: AbortSignal.timeout(10_000),
    });
    const isAuthOrQuotaFailure = [401, 403, 429].includes(res.status);
    if (res.ok) return { ok: true, newStatus: "active", message: `Accepted (HTTP ${res.status})` };
    if (isAuthOrQuotaFailure) return { ok: false, newStatus: "exhausted", message: `Rejected or exhausted (HTTP ${res.status})` };
    return { ok: false, newStatus: null, message: `Unexpected response (HTTP ${res.status})` };
  } catch (err) {
    return { ok: false, newStatus: null, message: err instanceof Error ? `Request failed: ${err.message}` : "Request failed" };
  }
}

// Generic fallback for any other provider: a Bearer-auth GET against
// the source's own URL - confirms the key is accepted right now, not
// a guaranteed live quota reading (providers vary in auth/quota
// semantics, this is best-effort).
async function checkGenericKey(baseUrl: string, apiKey: string): Promise<KeyCheckResult> {
  try {
    const res = await fetch(baseUrl, {
      headers: { Authorization: `Bearer ${apiKey}` },
      signal: AbortSignal.timeout(10_000),
    });
    const isAuthOrQuotaFailure = [401, 403, 429].includes(res.status);
    if (res.ok) return { ok: true, newStatus: "active", message: `Accepted (HTTP ${res.status})` };
    if (isAuthOrQuotaFailure) return { ok: false, newStatus: "exhausted", message: `Rejected or exhausted (HTTP ${res.status})` };
    return { ok: false, newStatus: null, message: `Unexpected response (HTTP ${res.status})` };
  } catch (err) {
    return { ok: false, newStatus: null, message: err instanceof Error ? `Request failed: ${err.message}` : "Request failed" };
  }
}

export async function checkApiKey(apiKey: string, baseUrl: string): Promise<KeyCheckResult> {
  if (apiKey.startsWith("apify_api_")) return checkApifyKey(apiKey);
  try {
    if (new URL(baseUrl).hostname.endsWith("indeed.com")) return checkHasDataKey(apiKey);
  } catch {
    // Not a parseable URL - fall through to the generic check below,
    // which will fail in its own, more informative way.
  }
  return checkGenericKey(baseUrl, apiKey);
}

export async function applyKeyCheckResult(
  supabase: ReturnType<typeof createAdminClient>,
  keyId: string,
  result: KeyCheckResult,
) {
  const update: Record<string, unknown> = { last_checked_at: new Date().toISOString(), last_check_ok: result.ok };
  if (result.newStatus) update.status = result.newStatus;
  if (result.expiresAt !== undefined) update.expires_at = result.expiresAt;
  await supabase.from("source_api_keys").update(update).eq("id", keyId);
}
