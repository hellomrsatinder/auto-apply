"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function applyToJob(jobId: string) {
  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();

  if (!userData?.user) {
    redirect(`/login?next=/jobs/${jobId}`);
  }

  const { error } = await supabase.from("applications").insert({
    job_id: jobId,
    job_seeker_id: userData.user.id,
    method: "manual",
  });

  // Ignore a duplicate-application conflict (unique (job_id, job_seeker_id))
  // - the candidate already applied, which is the desired end state anyway.
  if (error && error.code !== "23505") {
    throw new Error(error.message);
  }

  revalidatePath(`/jobs/${jobId}`);
  redirect(`/jobs/${jobId}?applied=1`);
}
