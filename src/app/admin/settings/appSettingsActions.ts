"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireSuperAdmin } from "@/lib/admin/guard";
import { logAdminAction } from "@/lib/admin/audit";

export async function updateJobsRemotePolicy(formData: FormData) {
  const { adminId } = await requireSuperAdmin();

  const minMatchPctForAutoApply = Math.min(100, Math.max(0, Math.round(Number(formData.get("minMatchPctForAutoApply") ?? 50) || 0)));
  const allowHybridListings = formData.get("allowHybridListings") === "on";

  const supabase = createAdminClient();
  const { error } = await supabase
    .from("app_settings")
    .update({ value: { minMatchPctForAutoApply, allowHybridListings }, updated_at: new Date().toISOString() })
    .eq("key", "jobs_remote_policy");
  if (error) throw new Error(error.message);

  await logAdminAction(adminId, "update_jobs_remote_policy", "app_settings", "jobs_remote_policy", {
    minMatchPctForAutoApply,
    allowHybridListings,
  });
  revalidatePath("/admin/settings");
}

export async function updateQuickApplyCvBuilderSettings(formData: FormData) {
  const { adminId } = await requireSuperAdmin();

  const cvTailorMonthlyLimit = Math.max(0, Math.round(Number(formData.get("cvTailorMonthlyLimit") ?? 3) || 0));
  const cvAutoFillMonthlyLimit = Math.max(0, Math.round(Number(formData.get("cvAutoFillMonthlyLimit") ?? 5) || 0));

  const supabase = createAdminClient();
  const { error } = await supabase
    .from("app_settings")
    .update({ value: { cvTailorMonthlyLimit, cvAutoFillMonthlyLimit }, updated_at: new Date().toISOString() })
    .eq("key", "quick_apply_cv_builder");
  if (error) throw new Error(error.message);

  await logAdminAction(adminId, "update_quick_apply_cv_builder_settings", "app_settings", "quick_apply_cv_builder", {
    cvTailorMonthlyLimit,
    cvAutoFillMonthlyLimit,
  });
  revalidatePath("/admin/settings");
}
