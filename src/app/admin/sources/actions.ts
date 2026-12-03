"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireSuperAdmin } from "@/lib/admin/guard";
import { logAdminAction } from "@/lib/admin/audit";
import { runScraper } from "@/lib/scraper";

export async function runSourceNow(sourceId: string) {
  const { adminId } = await requireSuperAdmin();
  const summary = await runScraper(sourceId);
  await logAdminAction(adminId, "run_source", "source", sourceId, { summary });
  revalidatePath("/admin/sources");
  return summary;
}

export async function runAllNow() {
  const { adminId } = await requireSuperAdmin();
  const summary = await runScraper();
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
