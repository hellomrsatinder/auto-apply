"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireSuperAdmin } from "@/lib/admin/guard";
import { logAdminAction } from "@/lib/admin/audit";

const BILLING_CYCLES = ["monthly", "yearly"] as const;

export async function createPlan(formData: FormData) {
  const { adminId } = await requireSuperAdmin();

  const name = String(formData.get("name") ?? "").trim();
  const priceDollars = Number(formData.get("priceDollars") ?? 0) || 0;
  const billingCycle = String(formData.get("billingCycle") ?? "monthly");
  const autoApplyLimit = Math.max(0, Math.round(Number(formData.get("autoApplyLimit") ?? 0) || 0));
  const requiresOwnAiKey = formData.get("requiresOwnAiKey") === "on";
  if (!name) throw new Error("Give the plan a name.");

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("plans")
    .insert({
      name,
      price_cents: Math.round(priceDollars * 100),
      billing_cycle: (BILLING_CYCLES as readonly string[]).includes(billingCycle) ? billingCycle : "monthly",
      auto_apply_limit: autoApplyLimit,
      requires_own_ai_key: requiresOwnAiKey,
    })
    .select("id")
    .single();
  if (error) throw new Error(error.message);

  await logAdminAction(adminId, "create_plan", "plans", data.id, { name });
  revalidatePath("/admin/settings");
}

export async function updatePlan(id: string, formData: FormData) {
  const { adminId } = await requireSuperAdmin();

  const name = String(formData.get("name") ?? "").trim();
  const priceDollars = Number(formData.get("priceDollars") ?? 0) || 0;
  const billingCycle = String(formData.get("billingCycle") ?? "monthly");
  const autoApplyLimit = Math.max(0, Math.round(Number(formData.get("autoApplyLimit") ?? 0) || 0));
  const requiresOwnAiKey = formData.get("requiresOwnAiKey") === "on";
  if (!name) throw new Error("Give the plan a name.");

  const supabase = createAdminClient();
  const { error } = await supabase
    .from("plans")
    .update({
      name,
      price_cents: Math.round(priceDollars * 100),
      billing_cycle: (BILLING_CYCLES as readonly string[]).includes(billingCycle) ? billingCycle : "monthly",
      auto_apply_limit: autoApplyLimit,
      requires_own_ai_key: requiresOwnAiKey,
    })
    .eq("id", id);
  if (error) throw new Error(error.message);

  await logAdminAction(adminId, "update_plan", "plans", id, { name });
  revalidatePath("/admin/settings");
}

export async function deletePlan(id: string) {
  const { adminId } = await requireSuperAdmin();
  const supabase = createAdminClient();
  const { error } = await supabase.from("plans").delete().eq("id", id);
  if (error) throw new Error(error.message);
  await logAdminAction(adminId, "delete_plan", "plans", id, {});
  revalidatePath("/admin/settings");
}
