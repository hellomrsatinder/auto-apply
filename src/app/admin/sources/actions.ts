"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireSuperAdmin } from "@/lib/admin/guard";
import { logAdminAction } from "@/lib/admin/audit";
import { runScraper } from "@/lib/scraper";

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
  const label = textOrNull(formData.get("label"));
  const email = textOrNull(formData.get("email"));
  const expiresAt = textOrNull(formData.get("expiresAt"));
  if (!apiKey) throw new Error("An API key value is required.");

  const { data, error } = await supabase
    .from("source_api_keys")
    .insert({ source_id: sourceId, api_key: apiKey, label, email, expires_at: expiresAt })
    .select("id")
    .single();
  if (error) throw new Error(error.message);

  await logAdminAction(adminId, "add_source_api_key", "source", sourceId, { label, email });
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

// A generic connectivity check (Bearer-auth GET against the source's
// base URL) - not every provider's quota/auth scheme works this way,
// so this confirms the key is accepted right now, not real-time quota.
export async function checkSourceApiKey(id: string, sourceId: string) {
  const { adminId } = await requireSuperAdmin();
  const supabase = createAdminClient();

  const [{ data: key }, { data: source }] = await Promise.all([
    supabase.from("source_api_keys").select("api_key").eq("id", id).single(),
    supabase.from("sources").select("base_url").eq("id", sourceId).single(),
  ]);
  if (!key || !source) throw new Error("Key or source not found.");

  let ok = false;
  let isAuthOrQuotaFailure = false;
  let message = "";
  try {
    const res = await fetch(source.base_url, {
      headers: { Authorization: `Bearer ${key.api_key}` },
      signal: AbortSignal.timeout(10000),
    });
    ok = res.ok;
    isAuthOrQuotaFailure = [401, 403, 429].includes(res.status);
    message = ok
      ? `Accepted (HTTP ${res.status})`
      : isAuthOrQuotaFailure
        ? `Rejected or exhausted (HTTP ${res.status})`
        : `Unexpected response (HTTP ${res.status})`;
  } catch (err) {
    message = err instanceof Error ? `Request failed: ${err.message}` : "Request failed";
  }

  // Only flip status on a clear auth/quota rejection or a clear
  // success - a network hiccup or unrelated server error shouldn't
  // mark a key exhausted.
  const statusUpdate = ok ? { status: "active" as const } : isAuthOrQuotaFailure ? { status: "exhausted" as const } : {};
  await supabase
    .from("source_api_keys")
    .update({ last_checked_at: new Date().toISOString(), last_check_ok: ok, ...statusUpdate })
    .eq("id", id);

  await logAdminAction(adminId, "check_source_api_key", "source", sourceId, { id, ok });
  revalidatePath(`/admin/sources/${sourceId}`);
  return { ok, message };
}
