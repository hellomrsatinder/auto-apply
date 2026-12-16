"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { generateText } from "@/lib/ai/providers";
import { extractResumeText } from "@/lib/resumeText";
import { getAppSetting } from "@/lib/appSettings";
import { startOfCurrentMonthIso, parseJsonLoose } from "./cvHelpers";

export async function requireSeeker() {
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

export async function uploadResume(formData: FormData): Promise<{ error?: string; path?: string }> {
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
  return { path };
}

export async function getResumeDownloadUrl(storagePath: string): Promise<string | null> {
  const { supabase } = await requireSeeker();
  const { data } = await supabase.storage.from("resumes").createSignedUrl(storagePath, 60);
  return data?.signedUrl ?? null;
}

// Drafts a cover letter from the seeker's profile + the job's description -
// never persisted server-side, just returned for the user to edit/copy.
// Never throws: returns null when no AI provider key is configured.
export async function tailorForJob(jobId: string): Promise<{ draft: string | null; note?: string }> {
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
    userId,
  });
  return { draft };
}

export type CvSuggestion = {
  title: string;
  detail: string;
  points: number;
  before: string;
  after: string;
};

export type CvTailorResult = {
  originalScore: number;
  tailoredScore: number;
  suggestions: CvSuggestion[];
  resumeText: string;
  generationsThisMonth: number;
  generationsLimit: number;
};

function clampScore(value: unknown): number {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(100, Math.round(n)));
}

// Produces structured, checkable edit suggestions for the seeker's real
// uploaded CV against a specific job - not a single rewritten blob. Each
// suggestion's `before` must be an exact substring of the real resume
// text (enforced below, not just requested in the prompt) so the caller
// can render an honest diff; a suggestion that doesn't verify against the
// source text is dropped rather than shown. Scores are the AI's own
// estimate of match quality, not the deterministic skill-overlap score
// used elsewhere (scoreJob()) - callers should label them as an estimate.
// `storagePath` lets the caller tailor from a specific past upload (the
// wizard's "Choose CV" step) instead of always the current active one -
// still the user's own file, Storage RLS scopes `resumes` to each user's
// own folder either way.
export async function tailorCvForJob(
  jobId: string,
  storagePath?: string,
): Promise<{ ok: true; result: CvTailorResult } | { ok: false; note: string }> {
  const { supabase, userId } = await requireSeeker();

  const [{ count }, { cvTailorMonthlyLimit: CV_GENERATIONS_LIMIT }] = await Promise.all([
    supabase
      .from("cv_generations")
      .select("id", { count: "exact", head: true })
      .eq("job_seeker_id", userId)
      .eq("kind", "cv")
      .gte("created_at", startOfCurrentMonthIso()),
    getAppSetting(supabase, "quick_apply_cv_builder"),
  ]);
  const generationsThisMonth = count ?? 0;
  if (generationsThisMonth >= CV_GENERATIONS_LIMIT) {
    return {
      ok: false,
      note: `You've used all ${CV_GENERATIONS_LIMIT} free CV generations this month - they reset next month.`,
    };
  }

  const [{ data: profile }, { data: job }, { data: education }, { data: experience }, { data: projects }] = await Promise.all([
    storagePath ? Promise.resolve({ data: { resume_url: storagePath } }) : supabase.from("profiles").select("resume_url").eq("id", userId).single(),
    supabase.from("jobs").select("title, company_name, description").eq("id", jobId).maybeSingle(),
    supabase.from("profile_education").select("school, degree, period").eq("job_seeker_id", userId),
    supabase.from("profile_experience").select("company, title, period, description").eq("job_seeker_id", userId),
    supabase.from("profile_projects").select("name, description, period").eq("job_seeker_id", userId),
  ]);
  if (!job) return { ok: false, note: "Job not found." };
  if (!profile?.resume_url) {
    return { ok: false, note: "Upload a CV first, then come back here to generate one tailored to this job." };
  }

  const { data: file, error: downloadError } = await supabase.storage.from("resumes").download(profile.resume_url);
  if (downloadError || !file) {
    return { ok: false, note: "Couldn't read your uploaded CV file - try uploading it again." };
  }

  const resumeText = await extractResumeText(new Uint8Array(await file.arrayBuffer()), profile.resume_url);
  if (!resumeText) {
    return {
      ok: false,
      note: "Couldn't read text from your uploaded CV - .doc files aren't supported for this yet, try re-uploading as a PDF or .docx.",
    };
  }

  // Structured sections saved via the "Auto-fill from my CV" review flow -
  // same source document as resumeText below, just pre-separated into
  // clean sections instead of whatever shape the raw text happens to be
  // in. Additive only: omitted entirely when the seeker hasn't saved any.
  const structuredSections = [
    education?.length
      ? `Education (structured):\n${education.map((e) => `- ${[e.school, e.degree, e.period].filter(Boolean).join(", ")}`).join("\n")}`
      : null,
    experience?.length
      ? `Experience (structured):\n${experience
          .map((e) => `- ${[e.title, e.company, e.period].filter(Boolean).join(", ")}${e.description ? `: ${e.description}` : ""}`)
          .join("\n")}`
      : null,
    projects?.length
      ? `Recent projects (structured):\n${projects
          .map((p) => `- ${[p.name, p.period].filter(Boolean).join(", ")}${p.description ? `: ${p.description}` : ""}`)
          .join("\n")}`
      : null,
  ]
    .filter(Boolean)
    .join("\n\n");

  const prompt = [
    `Job: ${job.title} at ${job.company_name}`,
    `Job description: ${job.description?.slice(0, 2000) ?? ""}`,
    `Candidate's current CV, verbatim:\n${resumeText.slice(0, 6000)}`,
    structuredSections || null,
  ]
    .filter(Boolean)
    .join("\n\n");

  const raw = await generateText(prompt, {
    system: [
      "You tailor a candidate's real CV to a specific job. Suggest 3-5 concrete edits, each reordering,",
      "emphasizing, or quantifying something that is ALREADY in the CV text - never invent an employer,",
      "title, date, or skill that isn't there. If a genuinely new specific number would strengthen a point",
      "(e.g. a percentage or count) and isn't already in the CV, write it inside [brackets] as a placeholder",
      "for the candidate to confirm or fill in themselves - never state an invented number as fact.",
      "",
      'Respond with ONLY this JSON shape, no markdown, no prose outside the object: {"originalScore": number 0-100,',
      '"tailoredScore": number 0-100, "suggestions": [{"title": string, "detail": string (one sentence, why this',
      'helps for this job), "points": number (this suggestion\'s share of the score gain), "before": string (an',
      "exact, verbatim substring copied from the CV text above - not paraphrased), \"after\": string (the rewritten",
      'replacement for that exact substring)}]}',
      "originalScore is your honest estimate of how well the CV as-is matches this job. tailoredScore is your",
      "estimate after all suggestions are applied - the sum of each suggestion's points should roughly equal",
      "tailoredScore minus originalScore.",
    ].join(" "),
    userId,
  });
  if (!raw) return { ok: false, note: "No AI provider key is configured yet - add one in Settings to use this." };

  const parsed = parseJsonLoose(raw) as
    | { originalScore?: unknown; tailoredScore?: unknown; suggestions?: unknown }
    | null;
  if (!parsed) return { ok: false, note: "The AI didn't return a usable result this time - try again." };

  const rawSuggestions = Array.isArray(parsed.suggestions) ? parsed.suggestions : [];
  const suggestions: CvSuggestion[] = rawSuggestions
    .map((s): CvSuggestion | null => {
      if (!s || typeof s !== "object") return null;
      const r = s as Record<string, unknown>;
      const before = typeof r.before === "string" ? r.before : "";
      const after = typeof r.after === "string" ? r.after : "";
      const title = typeof r.title === "string" ? r.title : "";
      // The real honesty check: if the model's "before" text can't actually
      // be found in the candidate's real CV, there's nothing real to show a
      // diff against - drop it rather than render a fabricated-looking edit.
      if (!before || !after || !title || !resumeText.includes(before)) return null;
      return {
        title,
        detail: typeof r.detail === "string" ? r.detail : "",
        points: Math.max(0, Math.round(Number(r.points) || 0)),
        before,
        after,
      };
    })
    .filter((s): s is CvSuggestion => s !== null)
    .slice(0, 8);

  await supabase.from("cv_generations").insert({ job_seeker_id: userId, job_id: jobId, kind: "cv" });

  return {
    ok: true,
    result: {
      originalScore: clampScore(parsed.originalScore),
      tailoredScore: clampScore(parsed.tailoredScore),
      suggestions,
      resumeText,
      generationsThisMonth: generationsThisMonth + 1,
      generationsLimit: CV_GENERATIONS_LIMIT,
    },
  };
}
