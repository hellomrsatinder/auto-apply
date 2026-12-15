"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireSuperAdmin } from "@/lib/admin/guard";
import { logAdminAction } from "@/lib/admin/audit";
import type { UserRole } from "@/lib/types";

export async function setUserRole(userId: string, role: UserRole) {
  const { adminId } = await requireSuperAdmin();
  const supabase = createAdminClient();

  const { error } = await supabase.from("profiles").update({ role }).eq("id", userId);
  if (error) throw new Error(error.message);

  await logAdminAction(adminId, "set_role", "user", userId, { role });
  revalidatePath("/admin/users");
}

export async function suspendUser(userId: string, reason: string) {
  const { adminId } = await requireSuperAdmin();
  const supabase = createAdminClient();

  const { error: authError } = await supabase.auth.admin.updateUserById(userId, {
    ban_duration: "876000h",
  });
  if (authError) throw new Error(authError.message);

  const { error } = await supabase
    .from("profiles")
    .update({ is_suspended: true, suspended_at: new Date().toISOString(), suspended_reason: reason })
    .eq("id", userId);
  if (error) throw new Error(error.message);

  await logAdminAction(adminId, "suspend_user", "user", userId, { reason });
  revalidatePath("/admin/users");
}

export async function unsuspendUser(userId: string) {
  const { adminId } = await requireSuperAdmin();
  const supabase = createAdminClient();

  const { error: authError } = await supabase.auth.admin.updateUserById(userId, {
    ban_duration: "none",
  });
  if (authError) throw new Error(authError.message);

  const { error } = await supabase
    .from("profiles")
    .update({ is_suspended: false, suspended_at: null, suspended_reason: null })
    .eq("id", userId);
  if (error) throw new Error(error.message);

  await logAdminAction(adminId, "unsuspend_user", "user", userId, {});
  revalidatePath("/admin/users");
}

// A job seeker has at most one active subscription at a time - clearing the
// old one before inserting (rather than updating in place) keeps history of
// past plan changes in the subscriptions table instead of overwriting it.
export async function setUserPlan(jobSeekerId: string, planId: string | null) {
  const { adminId } = await requireSuperAdmin();
  const supabase = createAdminClient();

  const { error: clearError } = await supabase
    .from("subscriptions")
    .update({ status: "cancelled", end_date: new Date().toISOString() })
    .eq("job_seeker_id", jobSeekerId)
    .eq("status", "active");
  if (clearError) throw new Error(clearError.message);

  if (planId) {
    const { error } = await supabase.from("subscriptions").insert({ job_seeker_id: jobSeekerId, plan_id: planId, status: "active" });
    if (error) throw new Error(error.message);
  }

  await logAdminAction(adminId, "set_user_plan", "user", jobSeekerId, { planId });
  revalidatePath("/admin/users");
}

export async function verifyCompany(companyId: string) {
  const { adminId } = await requireSuperAdmin();
  const supabase = createAdminClient();

  const { error } = await supabase.from("companies").update({ verification_status: "verified" }).eq("id", companyId);
  if (error) throw new Error(error.message);

  await logAdminAction(adminId, "verify_company", "company", companyId, {});
  revalidatePath("/admin/users");
  revalidatePath("/admin");
}

export async function inviteStaffMember(email: string, role: UserRole) {
  const { adminId } = await requireSuperAdmin();
  const supabase = createAdminClient();

  const { data, error } = await supabase.auth.admin.inviteUserByEmail(email);
  if (error) throw new Error(error.message);

  if (data.user) {
    const { error: roleError } = await supabase.from("profiles").update({ role }).eq("id", data.user.id);
    if (roleError) throw new Error(roleError.message);
  }

  await logAdminAction(adminId, "invite_staff", "user", data.user?.id ?? null, { email, role });
  revalidatePath("/admin/users");
}

export async function generateImpersonationLink(userId: string, email: string) {
  const { adminId } = await requireSuperAdmin();
  const supabase = createAdminClient();

  const { data, error } = await supabase.auth.admin.generateLink({
    type: "magiclink",
    email,
  });
  if (error) throw new Error(error.message);

  await logAdminAction(adminId, "generate_impersonation_link", "user", userId, { email });

  return data.properties?.action_link ?? null;
}
