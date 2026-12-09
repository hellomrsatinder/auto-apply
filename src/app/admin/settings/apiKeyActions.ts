"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireSuperAdmin } from "@/lib/admin/guard";
import { logAdminAction } from "@/lib/admin/audit";
import { testProviderKey, type KeyTestResult } from "@/lib/enrichment/providers";

const PROVIDERS = ["peopledatalabs", "apollo", "hunter", "exa"] as const;
type Provider = (typeof PROVIDERS)[number];

function isProvider(value: string): value is Provider {
  return (PROVIDERS as readonly string[]).includes(value);
}

export async function addProviderKey(formData: FormData) {
  const { adminId } = await requireSuperAdmin();

  const provider = String(formData.get("provider") ?? "");
  const apiKey = String(formData.get("apiKey") ?? "").trim();
  const label = String(formData.get("label") ?? "").trim() || null;
  if (!isProvider(provider) || !apiKey) throw new Error("A provider and API key are required.");

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("provider_credentials")
    .insert({ provider, api_key: apiKey, label, created_by: adminId })
    .select("id")
    .single();
  if (error) throw new Error(error.message);

  // Never log the key value itself, even in the audit trail.
  await logAdminAction(adminId, "add_provider_key", "provider_credentials", data.id, { provider, label });
  revalidatePath("/admin/settings");
}

export async function setProviderKeyActive(id: string, isActive: boolean) {
  const { adminId } = await requireSuperAdmin();
  const supabase = createAdminClient();
  const { error } = await supabase.from("provider_credentials").update({ is_active: isActive }).eq("id", id);
  if (error) throw new Error(error.message);
  await logAdminAction(adminId, "set_provider_key_active", "provider_credentials", id, { isActive });
  revalidatePath("/admin/settings");
}

// Read-only - makes a real call to the provider with this one key (not
// the rotation list) and reports whether it's actually valid, rather
// than waiting to find out the next time a lookup runs. Nothing is
// written to the audit trail since nothing changes.
export async function testProviderKeyById(id: string): Promise<KeyTestResult> {
  await requireSuperAdmin();
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("provider_credentials")
    .select("provider, api_key")
    .eq("id", id)
    .maybeSingle();
  if (error || !data) throw new Error(error?.message ?? "Key not found.");
  return testProviderKey(data.provider, data.api_key);
}

export async function deleteProviderKey(id: string) {
  const { adminId } = await requireSuperAdmin();
  const supabase = createAdminClient();
  const { error } = await supabase.from("provider_credentials").delete().eq("id", id);
  if (error) throw new Error(error.message);
  await logAdminAction(adminId, "delete_provider_key", "provider_credentials", id, {});
  revalidatePath("/admin/settings");
}
