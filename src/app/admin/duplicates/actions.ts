"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireSuperAdmin } from "@/lib/admin/guard";
import { logAdminAction } from "@/lib/admin/audit";

export async function deleteDuplicate(duplicateId: string) {
  const { adminId } = await requireSuperAdmin();
  const supabase = createAdminClient();

  const { error } = await supabase.from("jobs").delete().eq("id", duplicateId);
  if (error) throw new Error(error.message);

  await logAdminAction(adminId, "delete_duplicate", "job", duplicateId, {});
  revalidatePath("/admin/duplicates");
  revalidatePath("/manage");
}

type JobQualityRow = {
  id: string;
  description: string;
  salary_range: string | null;
  category_id: string | null;
  posted_at: string;
};

function qualityScore(job: JobQualityRow | undefined) {
  if (!job) return -1;
  let score = 0;
  if (job.description && job.description.trim().length > 0) score += 1;
  if (job.salary_range) score += 1;
  if (job.category_id) score += 1;
  return score;
}

// Deletes one side of every detected duplicate pair, keeping whichever
// has more real data filled in (description/salary/category); a tie
// keeps the earlier-posted one, since that's more likely the original
// listing rather than a later re-syndication. No per-pair human
// judgment, since this runs on every candidate at once.
export async function deleteAllDuplicates() {
  const { adminId } = await requireSuperAdmin();
  const supabase = createAdminClient();

  const { data: candidates, error } = await supabase.rpc("find_duplicate_candidates");
  if (error) throw new Error(error.message);
  if (!candidates || candidates.length === 0) return { deleted: 0 };

  const ids = Array.from(new Set(candidates.flatMap((c: { job_a_id: string; job_b_id: string }) => [c.job_a_id, c.job_b_id])));
  const { data: jobs } = await supabase
    .from("jobs")
    .select("id, description, salary_range, category_id, posted_at")
    .in("id", ids);
  const jobById = new Map((jobs ?? []).map((j) => [j.id, j as JobQualityRow]));

  const toDelete = new Set<string>();
  for (const c of candidates as { job_a_id: string; job_b_id: string }[]) {
    if (toDelete.has(c.job_a_id) || toDelete.has(c.job_b_id)) continue; // already resolved via another pair
    const jobA = jobById.get(c.job_a_id);
    const jobB = jobById.get(c.job_b_id);
    const scoreA = qualityScore(jobA);
    const scoreB = qualityScore(jobB);

    let deleteId: string;
    if (scoreA !== scoreB) {
      deleteId = scoreA > scoreB ? c.job_b_id : c.job_a_id;
    } else {
      const postedA = jobA ? new Date(jobA.posted_at).getTime() : Infinity;
      const postedB = jobB ? new Date(jobB.posted_at).getTime() : Infinity;
      deleteId = postedA <= postedB ? c.job_b_id : c.job_a_id;
    }
    toDelete.add(deleteId);
  }

  if (toDelete.size === 0) return { deleted: 0 };

  const { error: deleteError } = await supabase.from("jobs").delete().in("id", Array.from(toDelete));
  if (deleteError) throw new Error(deleteError.message);

  await logAdminAction(adminId, "delete_all_duplicates", "job", null, { count: toDelete.size });
  revalidatePath("/admin/duplicates");
  revalidatePath("/manage");
  return { deleted: toDelete.size };
}
