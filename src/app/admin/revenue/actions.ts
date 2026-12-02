"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireSuperAdmin } from "@/lib/admin/guard";
import { logAdminAction } from "@/lib/admin/audit";

export async function addAdRevenueEntry(
  amountCents: number,
  source: string,
  periodStart: string,
  periodEnd: string,
  note: string,
) {
  const { adminId } = await requireSuperAdmin();
  const supabase = createAdminClient();
  const { error } = await supabase.from("ad_revenue_entries").insert({
    amount_cents: amountCents,
    source,
    period_start: periodStart,
    period_end: periodEnd,
    note: note || null,
    created_by: adminId,
  });
  if (error) throw new Error(error.message);
  await logAdminAction(adminId, "add_ad_revenue_entry", "ad_revenue_entry", null, {
    amountCents,
    source,
  });
  revalidatePath("/admin/revenue");
}
