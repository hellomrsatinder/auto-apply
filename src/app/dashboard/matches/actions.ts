"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

async function requireSeeker(next: string) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data?.user) redirect(`/login?next=${next}`);
  return { supabase, userId: data.user.id };
}

export async function saveJob(jobId: string) {
  const { supabase, userId } = await requireSeeker("/dashboard/matches");
  const { error } = await supabase.from("saved_jobs").insert({ job_seeker_id: userId, job_id: jobId });
  // Ignore a duplicate-save conflict (already saved) - desired end state anyway.
  if (error && error.code !== "23505") throw new Error(error.message);
  revalidatePath("/dashboard/matches");
  revalidatePath("/dashboard/queue");
  revalidatePath("/dashboard");
}

export async function unsaveJob(jobId: string) {
  const { supabase, userId } = await requireSeeker("/dashboard/matches");
  const { error } = await supabase.from("saved_jobs").delete().eq("job_seeker_id", userId).eq("job_id", jobId);
  if (error) throw new Error(error.message);
  revalidatePath("/dashboard/matches");
  revalidatePath("/dashboard/queue");
  revalidatePath("/dashboard");
}

// Finds or creates the conversation with this job's company. Returns the
// conversation id for the caller to navigate to - a job with no company on
// file (older scraped rows, before enrichment started setting
// jobs.company_id) has no one to message, so the button that calls this is
// hidden in that case rather than this throwing.
export async function askEmployer(jobId: string): Promise<{ conversationId: string }> {
  const { supabase, userId } = await requireSeeker("/dashboard/matches");

  const { data: job } = await supabase.from("jobs").select("id, company_id").eq("id", jobId).maybeSingle();
  if (!job?.company_id) throw new Error("This job has no company on file to message yet.");

  const { data: existing } = await supabase
    .from("conversations")
    .select("id")
    .eq("job_seeker_id", userId)
    .eq("company_id", job.company_id)
    .eq("job_id", jobId)
    .maybeSingle();

  if (existing?.id) return { conversationId: existing.id };

  const { data: created, error } = await supabase
    .from("conversations")
    .insert({ job_seeker_id: userId, company_id: job.company_id, job_id: jobId })
    .select("id")
    .single();
  if (error) throw new Error(error.message);
  return { conversationId: created.id };
}
