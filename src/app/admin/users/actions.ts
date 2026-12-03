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
