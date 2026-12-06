"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireSuperAdmin } from "@/lib/admin/guard";
import { logAdminAction } from "@/lib/admin/audit";
import { runScraper } from "@/lib/scraper";
import { applyKeyCheckResult, checkApiKey } from "@/lib/sources/keyHealth";

function textOrNull(value: FormDataEntryValue | null) {
  const s = String(value ?? "").trim();
  return s ? s : null;
}

export async function runSourceNow(sourceId: string) {
  const { adminId } = await requireSuperAdmin();
  const summary = await runScraper(sourceId, { force: true });
  await logAdminAction(adminId, "run_source", "source", sourceId, { summary });
  revalidatePath("/admin/sources");
  revalidatePath(`/admin/sources/${sourceId}`);
  return summary;
}

export async function runAllNow() {
  const { adminId } = await requireSuperAdmin();
  const summary = await runScraper(undefined, { force: true });
  await logAdminAction(adminId, "run_all_sources", "source", null, { summary });
  revalidatePath("/admin/sources");
  return summary;
}

export async function setSourceActive(sourceId: string, isActive: boolean) {
  const { adminId } = await requireSuperAdmin();
  const supabase = createAdminClient();
  const { error } = await supabase.from("sources").update({ is_active: isActive }).eq("id", sourceId);
  if (error) throw new Error(error.message);
  await logAdminAction(adminId, "set_source_active", "source", sourceId, { isActive });
  revalidatePath("/admin/sources");
  revalidatePath(`/admin/sources/${sourceId}`);
}

export async function createSource(name: string, baseUrl: string) {
  const { adminId } = await requireSuperAdmin();
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("sources")
    .insert({ name, base_url: baseUrl, type: "rss", is_active: true })
    .select("id")
    .single();
  if (error) throw new Error(error.message);
  await logAdminAction(adminId, "create_source", "source", data.id, { name, baseUrl });
  revalidatePath("/admin/sources");
}

function parseKeywords(value: FormDataEntryValue | null) {
  const raw = String(value ?? "").trim();
  if (!raw) return null;
  return raw
    .split(",")
    .map((k) => k.trim())
    .filter(Boolean);
}

export async function updateSource(id: string, formData: FormData) {
  const { adminId } = await requireSuperAdmin();
  const supabase = createAdminClient();

  const fields = {
    name: String(formData.get("name") ?? "").trim(),
    base_url: String(formData.get("base_url") ?? "").trim(),
    type: String(formData.get("type") ?? "rss"),
    keywords: parseKeywords(formData.get("keywords")),
    sync_interval_minutes: textOrNull(formData.get("sync_interval_minutes"))
      ? Number(formData.get("sync_interval_minutes"))
      : null,
    api_key_label: textOrNull(formData.get("api_key_label")),
  };
  if (!fields.name || !fields.base_url) throw new Error("Name and feed URL are required.");

  const { error } = await supabase.from("sources").update(fields).eq("id", id);
  if (error) throw new Error(error.message);

  await logAdminAction(adminId, "update_source", "source", id, fields);
  revalidatePath(`/admin/sources/${id}`);
  revalidatePath("/admin/sources");
}

export async function deleteSource(id: string) {
  const { adminId } = await requireSuperAdmin();
  const supabase = createAdminClient();

  // jobs.source_id is set null, not cascaded - jobs already scraped
  // from this source stay put.
  const { error } = await supabase.from("sources").delete().eq("id", id);
  if (error) throw new Error(error.message);

  await logAdminAction(adminId, "delete_source", "source", id, {});
  revalidatePath("/admin/sources");
  redirect("/admin/sources");
}

export async function addSourceUrl(sourceId: string, url: string) {
  const { adminId } = await requireSuperAdmin();
  const supabase = createAdminClient();

  const { data, error } = await supabase.from("source_urls").insert({ source_id: sourceId, url }).select("id").single();
  if (error) throw new Error(error.message);

  await logAdminAction(adminId, "add_source_url", "source", sourceId, { url });
  revalidatePath(`/admin/sources/${sourceId}`);
  return data.id;
}

export async function deleteSourceUrl(id: string, sourceId: string) {
  const { adminId } = await requireSuperAdmin();
  const supabase = createAdminClient();

  const { error } = await supabase.from("source_urls").delete().eq("id", id);
  if (error) throw new Error(error.message);

  await logAdminAction(adminId, "delete_source_url", "source", sourceId, { id });
  revalidatePath(`/admin/sources/${sourceId}`);
}

export async function addSourceApiKey(sourceId: string, formData: FormData) {
  const { adminId } = await requireSuperAdmin();
  const supabase = createAdminClient();

  const apiKey = String(formData.get("apiKey") ?? "").trim();
  const email = textOrNull(formData.get("email"));
  const expiresAt = textOrNull(formData.get("expiresAt"));
  if (!apiKey) throw new Error("An API key value is required.");

  const { data, error } = await supabase
    .from("source_api_keys")
    .insert({ source_id: sourceId, api_key: apiKey, email, expires_at: expiresAt })
    .select("id")
    .single();
  if (error) throw new Error(error.message);

  await logAdminAction(adminId, "add_source_api_key", "source", sourceId, { email });
  revalidatePath(`/admin/sources/${sourceId}`);
  return data.id;
}

export async function deleteSourceApiKey(id: string, sourceId: string) {
  const { adminId } = await requireSuperAdmin();
  const supabase = createAdminClient();

  const { error } = await supabase.from("source_api_keys").delete().eq("id", id);
  if (error) throw new Error(error.message);

  await logAdminAction(adminId, "delete_source_api_key", "source", sourceId, { id });
  revalidatePath(`/admin/sources/${sourceId}`);
}

export async function setSourceApiKeyStatus(id: string, sourceId: string, status: "active" | "exhausted") {
  const { adminId } = await requireSuperAdmin();
  const supabase = createAdminClient();

  const { error } = await supabase.from("source_api_keys").update({ status }).eq("id", id);
  if (error) throw new Error(error.message);

  await logAdminAction(adminId, "set_source_api_key_status", "source", sourceId, { id, status });
  revalidatePath(`/admin/sources/${sourceId}`);
}

// Apify keys get a real usage-based check (see keyHealth.ts); anything
// else gets a generic Bearer-auth connectivity check against the
// source's own URL - not every provider's quota/auth scheme works that
// way, so that one confirms the key is accepted right now, not a
// guaranteed live quota reading.
export async function checkSourceApiKey(id: string, sourceId: string) {
  const { adminId } = await requireSuperAdmin();
  const supabase = createAdminClient();

  const [{ data: key }, { data: source }] = await Promise.all([
    supabase.from("source_api_keys").select("api_key").eq("id", id).single(),
    supabase.from("sources").select("base_url").eq("id", sourceId).single(),
  ]);
  if (!key || !source) throw new Error("Key or source not found.");

  const result = await checkApiKey(key.api_key, source.base_url);
  await applyKeyCheckResult(supabase, id, result);

  await logAdminAction(adminId, "check_source_api_key", "source", sourceId, { id, ok: result.ok });
  revalidatePath(`/admin/sources/${sourceId}`);
  return { ok: result.ok, message: result.message };
}
