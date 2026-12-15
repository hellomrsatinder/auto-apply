import { redirect, notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/supabase/currentUser";
import TailorWizard from "./TailorWizard";

export const metadata = { title: "Generate my CV" };

const CV_GENERATIONS_LIMIT = 3;

function startOfCurrentMonthIso(): string {
  const d = new Date();
  d.setUTCDate(1);
  d.setUTCHours(0, 0, 0, 0);
  return d.toISOString();
}

export default async function TailorCvPage({ params }: { params: Promise<{ jobId: string }> }) {
  const { jobId } = await params;
  const { user, role } = await getCurrentUser();
  if (!user) redirect(`/login?next=/dashboard/cv/tailor/${jobId}`);
  if (role !== "job_seeker") redirect("/dashboard");

  const supabase = await createClient();
  const [{ data: job }, { data: profile }, { data: versions }, { count }] = await Promise.all([
    supabase.from("jobs").select("id, title, company_name").eq("id", jobId).maybeSingle(),
    supabase.from("profiles").select("resume_url").eq("id", user.id).single(),
    supabase
      .from("cv_versions")
      .select("storage_path, filename, created_at")
      .eq("job_seeker_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("cv_generations")
      .select("id", { count: "exact", head: true })
      .eq("job_seeker_id", user.id)
      .eq("kind", "cv")
      .gte("created_at", startOfCurrentMonthIso()),
  ]);
  if (!job) notFound();

  return (
    <TailorWizard
      jobId={job.id}
      jobTitle={job.title}
      companyName={job.company_name}
      activeResumePath={profile?.resume_url ?? null}
      versions={(versions ?? []).map((v) => ({ storagePath: v.storage_path, filename: v.filename, createdAt: v.created_at }))}
      initialGenerationsThisMonth={count ?? 0}
      generationsLimit={CV_GENERATIONS_LIMIT}
    />
  );
}
