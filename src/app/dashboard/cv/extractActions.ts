"use server";

import { revalidatePath } from "next/cache";
import { requireSeeker } from "./actions";
import { parseJsonLoose, startOfCurrentMonthIso } from "./cvHelpers";
import { generateText } from "@/lib/ai/providers";
import { extractResumeText } from "@/lib/resumeText";
import { getAppSetting } from "@/lib/appSettings";

export type ExtractedEducation = { school: string; degree: string; period: string };
export type ExtractedExperience = { company: string; title: string; period: string; description: string };
export type ExtractedProject = { name: string; description: string; period: string };

export type ExtractedDetails = {
  headline: string | null;
  matchedSkills: { id: string; name: string }[];
  unmatchedSkillNames: string[];
  education: ExtractedEducation[];
  experience: ExtractedExperience[];
  projects: ExtractedProject[];
};

function asString(v: unknown): string {
  return typeof v === "string" ? v.trim() : "";
}

// Pulls Headline/Skills/Education/Experience/Projects out of a CV the
// seeker already uploaded, for the review panel to show before anything
// is saved - never writes to the profile itself (see saveExtractedDetails).
export async function extractResumeDetails(
  storagePath: string,
): Promise<{ ok: true; result: ExtractedDetails } | { ok: false; note: string }> {
  const { supabase, userId } = await requireSeeker();

  const [{ count }, { cvAutoFillMonthlyLimit: EXTRACT_LIMIT }] = await Promise.all([
    supabase
      .from("cv_generations")
      .select("id", { count: "exact", head: true })
      .eq("job_seeker_id", userId)
      .eq("kind", "extract")
      .gte("created_at", startOfCurrentMonthIso()),
    getAppSetting(supabase, "quick_apply_cv_builder"),
  ]);
  if ((count ?? 0) >= EXTRACT_LIMIT) {
    return { ok: false, note: `You've used all ${EXTRACT_LIMIT} free CV auto-fills this month - they reset next month.` };
  }

  const { data: file, error: downloadError } = await supabase.storage.from("resumes").download(storagePath);
  if (downloadError || !file) {
    return { ok: false, note: "Couldn't read your uploaded CV file - try uploading it again." };
  }

  const resumeText = await extractResumeText(new Uint8Array(await file.arrayBuffer()), storagePath);
  if (!resumeText) {
    return {
      ok: false,
      note: "Couldn't read text from your uploaded CV - .doc files aren't supported for this yet, try re-uploading as a PDF or .docx.",
    };
  }

  const raw = await generateText(`Candidate's CV, verbatim:\n${resumeText.slice(0, 8000)}`, {
    system: [
      "You extract structured profile details from a candidate's own CV text. Only pull out what is actually",
      "written in the CV - never invent a school, employer, title, date, or skill that isn't there. Omit a field",
      "entirely (null, or an empty array) rather than guess. A \"period\" is whatever date range the CV itself",
      "shows, verbatim or lightly cleaned up (e.g. \"2020 - 2023\"), never invented.",
      "",
      'Respond with ONLY this JSON shape, no markdown, no prose outside the object: {"headline": string|null (a',
      'short professional title line, only if the CV clearly states or implies one), "skills": string[] (skill/',
      'technology names mentioned in the CV), "education": [{"school": string, "degree": string, "period":',
      'string}], "experience": [{"company": string, "title": string, "period": string, "description": string',
      '(one short paragraph summarizing that role, from the CV\'s own bullet points)}], "projects": [{"name":',
      'string, "description": string, "period": string}]}',
    ].join(" "),
    userId,
  });
  if (!raw) return { ok: false, note: "No AI provider key is configured yet - add one in Settings to use this." };

  const parsed = parseJsonLoose(raw) as Record<string, unknown> | null;
  if (!parsed) return { ok: false, note: "The AI didn't return a usable result this time - try again." };

  const { data: allSkills } = await supabase.from("skills").select("id, name");
  const byLowerName = new Map((allSkills ?? []).map((s) => [s.name.toLowerCase(), s]));

  const rawSkillNames = Array.isArray(parsed.skills) ? parsed.skills.map(asString).filter(Boolean) : [];
  const matchedSkills: { id: string; name: string }[] = [];
  const unmatchedSkillNames: string[] = [];
  const seen = new Set<string>();
  for (const name of rawSkillNames) {
    const match = byLowerName.get(name.toLowerCase());
    if (match && !seen.has(match.id)) {
      seen.add(match.id);
      matchedSkills.push(match);
    } else if (!match) {
      unmatchedSkillNames.push(name);
    }
  }

  const education: ExtractedEducation[] = (Array.isArray(parsed.education) ? parsed.education : [])
    .map((e): ExtractedEducation | null => {
      if (!e || typeof e !== "object") return null;
      const r = e as Record<string, unknown>;
      const school = asString(r.school);
      if (!school) return null;
      return { school, degree: asString(r.degree), period: asString(r.period) };
    })
    .filter((e): e is ExtractedEducation => e !== null);

  const experience: ExtractedExperience[] = (Array.isArray(parsed.experience) ? parsed.experience : [])
    .map((e): ExtractedExperience | null => {
      if (!e || typeof e !== "object") return null;
      const r = e as Record<string, unknown>;
      const company = asString(r.company);
      if (!company) return null;
      return { company, title: asString(r.title), period: asString(r.period), description: asString(r.description) };
    })
    .filter((e): e is ExtractedExperience => e !== null);

  const projects: ExtractedProject[] = (Array.isArray(parsed.projects) ? parsed.projects : [])
    .map((e): ExtractedProject | null => {
      if (!e || typeof e !== "object") return null;
      const r = e as Record<string, unknown>;
      const name = asString(r.name);
      if (!name) return null;
      return { name, description: asString(r.description), period: asString(r.period) };
    })
    .filter((e): e is ExtractedProject => e !== null);

  await supabase.from("cv_generations").insert({ job_seeker_id: userId, kind: "extract" });

  return {
    ok: true,
    result: {
      headline: asString(parsed.headline) || null,
      matchedSkills,
      unmatchedSkillNames,
      education,
      experience,
      projects,
    },
  };
}

// Writes exactly what the user confirmed in the review panel (already
// edited/deselected there) - does not re-run extraction or re-derive
// anything.
export async function saveExtractedDetails(data: {
  headline?: string | null;
  skillIds?: string[];
  education?: ExtractedEducation[];
  experience?: ExtractedExperience[];
  projects?: ExtractedProject[];
}): Promise<{ error?: string }> {
  const { supabase, userId } = await requireSeeker();

  if (data.headline) {
    const { error } = await supabase.from("profiles").update({ headline: data.headline }).eq("id", userId);
    if (error) return { error: error.message };
  }

  for (const skillId of data.skillIds ?? []) {
    const { error } = await supabase.from("profile_skills").insert({ profile_id: userId, skill_id: skillId });
    if (error && error.code !== "23505") return { error: error.message };
  }

  if (data.education?.length) {
    const { error } = await supabase
      .from("profile_education")
      .insert(data.education.map((e) => ({ job_seeker_id: userId, ...e })));
    if (error) return { error: error.message };
  }

  if (data.experience?.length) {
    const { error } = await supabase
      .from("profile_experience")
      .insert(data.experience.map((e) => ({ job_seeker_id: userId, ...e })));
    if (error) return { error: error.message };
  }

  if (data.projects?.length) {
    const { error } = await supabase
      .from("profile_projects")
      .insert(data.projects.map((p) => ({ job_seeker_id: userId, ...p })));
    if (error) return { error: error.message };
  }

  revalidatePath("/dashboard/cv");
  revalidatePath("/dashboard");
  return {};
}

export async function deleteEducation(id: string) {
  const { supabase, userId } = await requireSeeker();
  await supabase.from("profile_education").delete().eq("id", id).eq("job_seeker_id", userId);
  revalidatePath("/dashboard/cv");
}

export async function deleteExperience(id: string) {
  const { supabase, userId } = await requireSeeker();
  await supabase.from("profile_experience").delete().eq("id", id).eq("job_seeker_id", userId);
  revalidatePath("/dashboard/cv");
}

export async function deleteProject(id: string) {
  const { supabase, userId } = await requireSeeker();
  await supabase.from("profile_projects").delete().eq("id", id).eq("job_seeker_id", userId);
  revalidatePath("/dashboard/cv");
}
