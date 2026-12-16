import type { SupabaseClient } from "@supabase/supabase-js";

export type JobsRemotePolicy = {
  minMatchPctForAutoApply: number;
  allowHybridListings: boolean;
};

export type QuickApplyCvBuilderSettings = {
  cvTailorMonthlyLimit: number;
  cvAutoFillMonthlyLimit: number;
};

const DEFAULTS = {
  jobs_remote_policy: { minMatchPctForAutoApply: 50, allowHybridListings: false } satisfies JobsRemotePolicy,
  quick_apply_cv_builder: { cvTailorMonthlyLimit: 3, cvAutoFillMonthlyLimit: 5 } satisfies QuickApplyCvBuilderSettings,
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function getAppSetting<K extends keyof typeof DEFAULTS>(supabase: SupabaseClient<any>, key: K): Promise<(typeof DEFAULTS)[K]> {
  const { data } = await supabase.from("app_settings").select("value").eq("key", key).maybeSingle();
  return { ...DEFAULTS[key], ...(data?.value ?? {}) };
}
