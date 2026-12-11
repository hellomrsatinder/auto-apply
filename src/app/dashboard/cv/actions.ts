"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { generateText } from "@/lib/ai/providers";

async function requireSeeker() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data?.user) redirect("/login?next=/dashboard/cv");
  return { supabase, userId: data.user.id };
}

export async function updateHeadline(formData: FormData) {
  const { supabase, userId } = await requireSeeker();
  const headline = String(formData.get("headline") ?? "").trim();
  const { error } = await supabase.from("profiles").update({ headline: headline || null }).eq("id", userId);
  if (error) throw new Error(error.message);
  revalidatePath("/dashboard/cv");
  revalidatePath("/dashboard");
}

export async function addSkill(skillId: string) {
  const { supabase, userId } = await requireSeeker();
  const { error } = await supabase.from("profile_skills").insert({ profile_id: userId, skill_id: skillId });
  if (error && error.code !== "23505") throw new Error(error.message);
  revalidatePath("/dashboard/cv");
}

export async function removeSkill(skillId: string) {
  const { supabase, userId } = await requireSeeker();
  const { error } = await supabase.from("profile_skills").delete().eq("profile_id", userId).eq("skill_id", skillId);
  if (error) throw new Error(error.message);
  revalidatePath("/dashboard/cv");
}

export async function uploadResume(formData: FormData): Promise<{ error?: string }> {
  const { supabase, userId } = await requireSeeker();
  const file = formData.get("file") as File | null;
  if (!file || file.size === 0) return { error: "Choose a file first." };
  if (file.size > 5 * 1024 * 1024) return { error: "File is too large (5MB max)." };

  const safeName = file.name.replace(/[^a-zA-Z0-9.\-_]/g, "_");
  const path = `${userId}/${Date.now()}-${safeName}`;
  const { error: uploadError } = await supabase.storage.from("resumes").upload(path, file, {
    contentType: file.type || "application/octet-stream",
  });
  if (uploadError) return { error: uploadError.message };

  const { error: profileError } = await supabase.from("profiles").update({ resume_url: path }).eq("id", userId);
  if (profileError) return { error: profileError.message };

  const { error: versionError } = await supabase
    .from("cv_versions")
    .insert({ job_seeker_id: userId, filename: file.name, storage_path: path });
  if (versionError) return { error: versionError.message };

  revalidatePath("/dashboard/cv");
  revalidatePath("/dashboard");
  return {};
}

export async function getResumeDownloadUrl(storagePath: string): Promise<string | null> {
  const { supabase } = await requireSeeker();
  const { data } = await supabase.storage.from("resumes").createSignedUrl(storagePath, 60);
  return data?.signedUrl ?? null;
}

// Drafts a cover letter from the seeker's profile + the job's description -
// never persisted server-side, just returned for the user to edit/copy.
// Never throws: returns null when no AI provider key is configured.
export async function tailorForJob(jobId: string): Promise<{ draft: string | null }> {
  const { supabase, userId } = await requireSeeker();

  const [{ data: profile }, { data: skillRows }, { data: job }] = await Promise.all([
    supabase.from("profiles").select("full_name, headline, location").eq("id", userId).single(),
    supabase.from("profile_skills").select("skills(name)").eq("profile_id", userId),
    supabase.from("jobs").select("title, company_name, description").eq("id", jobId).maybeSingle(),
  ]);
  if (!job) return { draft: null };

  const skills = ((skillRows ?? []) as { skills: { name: string } | { name: string }[] | null }[])
    .map((r) => (Array.isArray(r.skills) ? r.skills[0]?.name : r.skills?.name))
    .filter(Boolean)
    .join(", ");

  const prompt = [
    `Candidate: ${profile?.full_name ?? "the candidate"}`,
    profile?.headline ? `Headline: ${profile.headline}` : null,
    skills ? `Skills: ${skills}` : null,
    `Job: ${job.title} at ${job.company_name}`,
    `Job description: ${job.description?.slice(0, 2000) ?? ""}`,
  ]
    .filter(Boolean)
    .join("\n");

  const draft = await generateText(prompt, {
    system:
      "Write a concise, specific 3-paragraph cover letter for this candidate applying to this job, based only on " +
      "the details given. No placeholders like [Company Name] - use the real values provided. Plain text, no markdown.",
  });
  return { draft };
}
