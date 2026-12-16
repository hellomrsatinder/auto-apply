import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/supabase/currentUser";
import ResumeUploadForm from "./ResumeUploadForm";
import SkillsEditor from "./SkillsEditor";
import TailorPanel from "./TailorPanel";
import CvVersionsList, { type CvVersion } from "./CvVersionsList";
import { EducationList, ExperienceList, ProjectsList, type Education, type Experience, type Project } from "./ProfileDetailsLists";
import { updateHeadline } from "./actions";

export const metadata = { title: "CV & tailoring" };

export default async function CvPage({ searchParams }: { searchParams: Promise<{ job?: string }> }) {
  const { user, role } = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard/cv");
  if (role !== "job_seeker") redirect("/dashboard");

  const { job: jobParam } = await searchParams;
  const supabase = await createClient();

  const [
    { data: profile },
    { data: mySkillRows },
    { data: allSkills },
    { data: versions },
    { data: savedJobs },
    { data: education },
    { data: experience },
    { data: projects },
  ] = await Promise.all([
    supabase.from("profiles").select("headline, resume_url").eq("id", user.id).single(),
    supabase.from("profile_skills").select("skills(id, name)").eq("profile_id", user.id),
    supabase.from("skills").select("id, name").order("name"),
    supabase.from("cv_versions").select("id, filename, storage_path, created_at").eq("job_seeker_id", user.id).order("created_at", { ascending: false }),
    supabase
      .from("saved_jobs")
      .select("job_id, jobs(id, title, company_name)")
      .eq("job_seeker_id", user.id)
      .order("created_at", { ascending: false })
      .limit(20),
    supabase.from("profile_education").select("id, school, degree, period").eq("job_seeker_id", user.id).order("created_at"),
    supabase.from("profile_experience").select("id, company, title, period, description").eq("job_seeker_id", user.id).order("created_at"),
    supabase.from("profile_projects").select("id, name, description, period").eq("job_seeker_id", user.id).order("created_at"),
  ]);

  const mySkills = (mySkillRows ?? [])
    .map((r) => (Array.isArray(r.skills) ? r.skills[0] : r.skills))
    .filter((s): s is { id: string; name: string } => !!s);

  const savedQueueJobs = (savedJobs ?? [])
    .map((s) => (Array.isArray(s.jobs) ? s.jobs[0] : s.jobs))
    .filter((j): j is { id: string; title: string; company_name: string } => !!j);

  // Arriving from a job page's "Draft a cover letter" / "Generate my CV"
  // link doesn't require the job to be saved first - fetch it directly so
  // the dropdown below can preselect it even when it's not in the queue.
  let queueJobs = savedQueueJobs;
  if (jobParam && !savedQueueJobs.some((j) => j.id === jobParam)) {
    const { data: linkedJob } = await supabase.from("jobs").select("id, title, company_name").eq("id", jobParam).maybeSingle();
    if (linkedJob) queueJobs = [linkedJob, ...savedQueueJobs];
  }

  const fixes = [
    { done: !!profile?.resume_url, label: "Upload your CV" },
    { done: !!profile?.headline, label: "Add a professional headline" },
    { done: mySkills.length >= 3, label: "Add at least 3 skills" },
  ].filter((f) => !f.done);

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">CV & tailoring</h1>
      <p className="mt-1 text-sm text-foreground/60">Keep your CV and skills current, and draft a cover letter for any saved job.</p>

      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-[1fr_1fr]">
        <div className="space-y-5">
          <div className="rounded-xl border border-black/[0.06] bg-white p-5 shadow-sm">
            <h2 className="text-sm font-semibold">Your CV</h2>
            <div className="mt-3">
              <ResumeUploadForm resumeUrl={profile?.resume_url ?? null} />
            </div>
            <div className="mt-3">
              <CvVersionsList versions={(versions ?? []) as CvVersion[]} />
            </div>
          </div>

          <div className="rounded-xl border border-black/[0.06] bg-white p-5 shadow-sm">
            <h2 className="text-sm font-semibold">Headline</h2>
            <form action={updateHeadline} className="mt-2 flex gap-2">
              <input
                type="text"
                name="headline"
                defaultValue={profile?.headline ?? ""}
                placeholder="e.g. Senior Frontend Engineer"
                className="flex-1 rounded-md border border-black/10 bg-white px-3 py-2 text-sm focus:border-accent focus:outline-none"
              />
              <button type="submit" className="rounded-md border border-black/10 px-3 py-2 text-sm font-medium transition-colors hover:bg-black/[0.03]">
                Save
              </button>
            </form>
          </div>

          <div className="rounded-xl border border-black/[0.06] bg-white p-5 shadow-sm">
            <h2 className="text-sm font-semibold">Skills</h2>
            <div className="mt-2">
              <SkillsEditor mySkills={mySkills} allSkills={allSkills ?? []} />
            </div>
          </div>

          <div className="rounded-xl border border-black/[0.06] bg-white p-5 shadow-sm">
            <h2 className="text-sm font-semibold">Education</h2>
            <div className="mt-2">
              <EducationList items={(education ?? []) as Education[]} />
            </div>
          </div>

          <div className="rounded-xl border border-black/[0.06] bg-white p-5 shadow-sm">
            <h2 className="text-sm font-semibold">Experience</h2>
            <div className="mt-2">
              <ExperienceList items={(experience ?? []) as Experience[]} />
            </div>
          </div>

          <div className="rounded-xl border border-black/[0.06] bg-white p-5 shadow-sm">
            <h2 className="text-sm font-semibold">Recent projects</h2>
            <div className="mt-2">
              <ProjectsList items={(projects ?? []) as Project[]} />
            </div>
          </div>
        </div>

        <div className="space-y-5">
          {fixes.length > 0 && (
            <div className="rounded-xl border border-black/[0.06] bg-white p-5 shadow-sm">
              <h2 className="text-sm font-semibold">Suggested fixes</h2>
              <ul className="mt-2 space-y-1.5 text-sm text-foreground/70">
                {fixes.map((f) => (
                  <li key={f.label} className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-warning-foreground" />
                    {f.label}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="rounded-xl border border-black/[0.06] bg-white p-5 shadow-sm">
            <h2 className="text-sm font-semibold">Tailor for a job</h2>
            <p className="mt-1 text-xs text-foreground/50">Draft a cover letter, or generate a CV rewritten around a job&apos;s keywords.</p>
            <div className="mt-3">
              <TailorPanel jobs={queueJobs} initialJobId={jobParam} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
