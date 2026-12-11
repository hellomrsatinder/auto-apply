import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import CvTailorPreview from "@/components/cv-preview/CvTailorPreview";

export const metadata: Metadata = { title: "Generate my CV for this job (preview)" };

export default async function CvPreviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: job } = await supabase
    .from("jobs")
    .select("title, company_name, job_skills(skills(name))")
    .eq("id", id)
    .eq("status", "active")
    .maybeSingle();

  if (!job) notFound();

  type SkillJoin = { skills: { name: string } | { name: string }[] | null } | null;
  const keywords = ((job.job_skills ?? []) as SkillJoin[])
    .map((js) => {
      if (!js?.skills) return null;
      return Array.isArray(js.skills) ? (js.skills[0]?.name ?? null) : js.skills.name;
    })
    .filter((n): n is string => !!n);

  return <CvTailorPreview jobId={id} jobTitle={job.title} company={job.company_name} keywords={keywords} />;
}
