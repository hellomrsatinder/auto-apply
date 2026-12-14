"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

async function requireSeeker() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data?.user) redirect("/login?next=/dashboard/queue");
  return { supabase, userId: data.user.id };
}

// Creates a real application per job id (same insert shape as
// src/app/jobs/[id]/actions.ts's applyToJob), skipping ones already
// applied to rather than failing the whole batch.
export async function sendApplications(jobIds: string[]): Promise<{ sent: number }> {
  const { supabase, userId } = await requireSeeker();
  let sent = 0;
  for (const jobId of jobIds) {
    const { error } = await supabase.from("applications").insert({ job_id: jobId, job_seeker_id: userId, method: "manual" });
    if (!error) sent++;
    else if (error.code !== "23505") throw new Error(error.message);
  }
  revalidatePath("/dashboard/queue");
  revalidatePath("/dashboard/applications");
  revalidatePath("/dashboard");
  return { sent };
}

export async function removeFromQueue(jobId: string) {
  const { supabase, userId } = await requireSeeker();
  const { error } = await supabase.from("saved_jobs").delete().eq("job_seeker_id", userId).eq("job_id", jobId);
  if (error) throw new Error(error.message);
  revalidatePath("/dashboard/queue");
}
