"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireSuperAdmin } from "@/lib/admin/guard";
import { logAdminAction } from "@/lib/admin/audit";

export async function resolveReport(reportId: string) {
  const { adminId } = await requireSuperAdmin();
  const supabase = createAdminClient();
  const { error } = await supabase.from("reports").update({ status: "resolved" }).eq("id", reportId);
  if (error) throw new Error(error.message);
  await logAdminAction(adminId, "resolve_report", "report", reportId, {});
  revalidatePath("/admin/moderation");
}

export async function dismissReport(reportId: string) {
  const { adminId } = await requireSuperAdmin();
  const supabase = createAdminClient();
  const { error } = await supabase.from("reports").update({ status: "dismissed" }).eq("id", reportId);
  if (error) throw new Error(error.message);
  await logAdminAction(adminId, "dismiss_report", "report", reportId, {});
  revalidatePath("/admin/moderation");
}

export async function setJobStatus(jobId: string, status: "active" | "flagged") {
  const { adminId } = await requireSuperAdmin();
  const supabase = createAdminClient();
  const { error } = await supabase.from("jobs").update({ status }).eq("id", jobId);
  if (error) throw new Error(error.message);
  await logAdminAction(adminId, "set_job_status", "job", jobId, { status });
  revalidatePath("/admin/moderation");
  revalidatePath("/admin");
}

export async function setJobFeatured(jobId: string, featured: boolean) {
  const { adminId } = await requireSuperAdmin();
  const supabase = createAdminClient();
  const featuredUntil = featured
    ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
    : null;
  const { error } = await supabase
    .from("jobs")
    .update({ is_featured: featured, featured_until: featuredUntil })
    .eq("id", jobId);
  if (error) throw new Error(error.message);
  await logAdminAction(adminId, "set_job_featured", "job", jobId, { featured });
  revalidatePath("/admin/moderation");
  revalidatePath("/admin/revenue");
}

export async function setCompanyFlagged(companyId: string, flagged: boolean, reason: string) {
  const { adminId } = await requireSuperAdmin();
  const supabase = createAdminClient();
  const { error } = await supabase
    .from("companies")
    .update({ is_flagged: flagged, flag_reason: flagged ? reason : null })
    .eq("id", companyId);
  if (error) throw new Error(error.message);
  await logAdminAction(adminId, "set_company_flagged", "company", companyId, { flagged, reason });
  revalidatePath("/admin/moderation");
  revalidatePath("/admin");
}
