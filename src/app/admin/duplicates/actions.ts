"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireSuperAdmin } from "@/lib/admin/guard";
import { logAdminAction } from "@/lib/admin/audit";

export async function markDuplicate(keepId: string, duplicateId: string) {
  const { adminId } = await requireSuperAdmin();
  const supabase = createAdminClient();
  const { error } = await supabase
    .from("jobs")
    .update({ status: "duplicate", duplicate_of_job_id: keepId })
    .eq("id", duplicateId);
  if (error) throw new Error(error.message);
  await logAdminAction(adminId, "mark_duplicate", "job", duplicateId, { keepId });
  revalidatePath("/admin/duplicates");
}
