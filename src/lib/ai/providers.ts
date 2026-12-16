import { createAdminClient } from "@/lib/supabase/admin";

export type AiProvider = "anthropic" | "openai";

export type KeyTestResult = { ok: boolean; detail: string };

function statusDetail(status: number): string {
  if (status === 401 || status === 403) return "Invalid key";
  if (status === 402) return "Credit limit reached";
  if (status === 429) return "Rate limited";
  return `Unexpected response (${status})`;
}

// Cheapest possible real call to confirm a key works - a models list, not
// a billable generation.
export async function testAiProviderKey(provider: AiProvider, apiKey: string): Promise<KeyTestResult> {
  try {
    const res =
      provider === "anthropic"
        ? await fetch("https://api.anthropic.com/v1/models", {
            headers: { "x-api-key": apiKey, "anthropic-version": "2023-06-01" },
          })
        : await fetch("https://api.openai.com/v1/models", { headers: { Authorization: `Bearer ${apiKey}` } });
    return res.ok ? { ok: true, detail: "Valid" } : { ok: false, detail: statusDetail(res.status) };
  } catch {
    return { ok: false, detail: "Network error" };
  }
}

const EXHAUSTED_STATUSES = [401, 402, 403, 429];

async function getActiveApiKeys(provider: AiProvider): Promise<{ id: string; api_key: string }[]> {
  const supabase = createAdminClient();
  const { data } = await supabase
    .from("ai_provider_credentials")
    .select("id, api_key")
    .eq("provider", provider)
    .eq("is_active", true)
    .order("created_at");
  return data ?? [];
}

async function disableApiKey(id: string) {
  const supabase = createAdminClient();
  await supabase.from("ai_provider_credentials").update({ is_active: false }).eq("id", id);
}

// No active subscription = the most restrictive default (BYOK required),
// same convention already used for auto_apply_limit defaulting to 0 with
// no subscription row.
async function seekerRequiresOwnKey(userId: string): Promise<boolean> {
  const supabase = createAdminClient();
  const { data: subscription } = await supabase
    .from("subscriptions")
    .select("plans(requires_own_ai_key)")
    .eq("job_seeker_id", userId)
    .eq("status", "active")
    .maybeSingle();
  const plan = Array.isArray(subscription?.plans) ? subscription.plans[0] : subscription?.plans;
  return plan?.requires_own_ai_key ?? true;
}

async function getActiveUserApiKeys(userId: string): Promise<{ provider: AiProvider; api_key: string }[]> {
  const supabase = createAdminClient();
  const { data } = await supabase
    .from("user_ai_keys")
    .select("provider, api_key")
    .eq("job_seeker_id", userId)
    .eq("is_active", true)
    .order("created_at");
  return (data ?? []) as { provider: AiProvider; api_key: string }[];
}

export async function hasAnyActiveAiProviderKey(): Promise<boolean> {
  const supabase = createAdminClient();
  const { count } = await supabase
    .from("ai_provider_credentials")
    .select("id", { count: "exact", head: true })
    .eq("is_active", true);
  return (count ?? 0) > 0;
}

type GenerateResult = { text: string } | { exhausted: true } | null;

async function anthropicGenerate(apiKey: string, prompt: string, system?: string): Promise<GenerateResult> {
  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": apiKey, "anthropic-version": "2023-06-01", "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "claude-haiku-4-5",
        max_tokens: 1024,
        ...(system ? { system } : {}),
        messages: [{ role: "user", content: prompt }],
      }),
    });
    if (!res.ok) return EXHAUSTED_STATUSES.includes(res.status) ? { exhausted: true } : null;
    const data = await res.json();
    const text = data?.content?.[0]?.text;
    return typeof text === "string" ? { text } : null;
  } catch {
    return null;
  }
}

async function openaiGenerate(apiKey: string, prompt: string, system?: string): Promise<GenerateResult> {
  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [...(system ? [{ role: "system", content: system }] : []), { role: "user", content: prompt }],
      }),
    });
    if (!res.ok) return EXHAUSTED_STATUSES.includes(res.status) ? { exhausted: true } : null;
    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content;
    return typeof text === "string" ? { text } : null;
  } catch {
    return null;
  }
}

// Tries Anthropic's active keys first, then OpenAI's, same "disable on
// exhaustion, move to the next key" shape as
// src/lib/enrichment/providers.ts - just for text generation (CV
// tailoring, Interview Coach feedback) instead of company data. Returns
// null if nothing is configured or every key failed - callers must show a
// "add an AI provider key in Settings" state rather than fake output.
//
// `opts.userId`, when given, makes this plan-aware: a job seeker whose
// plan has `requires_own_ai_key` (the default with no subscription row)
// tries only their own `user_ai_keys` and never falls through to the
// shared admin pool - BYOK plans must never bill the shared keys.
export async function generateText(prompt: string, opts?: { system?: string; userId?: string }): Promise<string | null> {
  if (opts?.userId && (await seekerRequiresOwnKey(opts.userId))) {
    const userKeys = await getActiveUserApiKeys(opts.userId);
    for (const key of userKeys) {
      const result =
        key.provider === "anthropic"
          ? await anthropicGenerate(key.api_key, prompt, opts?.system)
          : await openaiGenerate(key.api_key, prompt, opts?.system);
      // A bad/exhausted key here is the seeker's own account, not ours to
      // manage - skip it rather than disabling it the way the shared pool's
      // keys get disabled below.
      if (result && !("exhausted" in result)) return result.text;
    }
    return null;
  }

  for (const provider of ["anthropic", "openai"] as const) {
    const keys = await getActiveApiKeys(provider);
    for (const key of keys) {
      const result =
        provider === "anthropic"
          ? await anthropicGenerate(key.api_key, prompt, opts?.system)
          : await openaiGenerate(key.api_key, prompt, opts?.system);
      if (result && "exhausted" in result) {
        await disableApiKey(key.id);
        continue;
      }
      if (result) return result.text;
    }
  }
  return null;
}
