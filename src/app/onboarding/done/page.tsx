import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { scoreJob, flattenJobSkills } from "@/lib/matching";

export const metadata = { title: "All set" };

const CANDIDATE_POOL_SIZE = 20;
const TOP_MATCHES = 3;

export default async function OnboardingDonePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [{ data: profile }, { data: selectedCategories }, { data: mySkillRows }] = await Promise.all([
    supabase.from("profiles").select("full_name, headline, bio, onboarding_completed_at, location").eq("id", user.id).single(),
    supabase.from("profile_categories").select("category_id").eq("job_seeker_id", user.id),
    supabase.from("profile_skills").select("skill_id").eq("profile_id", user.id),
  ]);

  if (!profile?.onboarding_completed_at) {
    await supabase.from("profiles").update({ onboarding_completed_at: new Date().toISOString() }).eq("id", user.id);
  }

  const categoryIds = (selectedCategories ?? []).map((r) => r.category_id);
  const seekerSkillIds = new Set((mySkillRows ?? []).map((r) => r.skill_id));

  let candidatesQuery = supabase
    .from("jobs")
    .select("id, title, company_name, salary_range, region_restriction, posted_at, job_skills(skill_id, skills(name))", {
      count: "exact",
    })
    .eq("status", "active")
    .order("posted_at", { ascending: false })
    .limit(CANDIDATE_POOL_SIZE);
  if (categoryIds.length > 0) candidatesQuery = candidatesQuery.in("category_id", categoryIds);

  const { data: candidates, count: totalMatches } = await candidatesQuery;

  const scored = (candidates ?? [])
    .map((job) => ({
      job,
      ...scoreJob(flattenJobSkills(job.job_skills), seekerSkillIds),
    }))
    .sort((a, b) => (b.matchPct ?? -1) - (a.matchPct ?? -1))
    .slice(0, TOP_MATCHES);

  const firstName = profile?.full_name?.trim().split(/\s+/)[0] || "there";
  const nextSteps = [
    !profile?.headline || !profile?.bio ? { label: "Finish your profile summary", href: "/onboarding/profile" } : null,
    seekerSkillIds.size < 3 ? { label: "Add a couple more skills", href: "/dashboard/cv" } : null,
    !profile?.location ? { label: "Add where you can work from", href: "/onboarding/location" } : null,
  ].filter((s): s is { label: string; href: string } => !!s);

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-surface px-4 py-16">
      <div className="animate-fade-in-up w-full max-w-2xl rounded-2xl border border-black/[0.06] bg-white p-8 shadow-sm sm:p-10">
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-success-bg text-success-foreground">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 6 9 17l-5-5" />
          </svg>
        </div>
        <h1 className="mt-4 text-3xl font-bold tracking-tight">You&apos;re all set, {firstName}</h1>
        <p className="mt-2 text-sm text-foreground/60">
          Your profile is ready.{" "}
          {totalMatches != null ? `We found ${totalMatches} job${totalMatches === 1 ? "" : "s"}.` : "Here are jobs that fit you."}
        </p>

        {scored.length > 0 && (
          <div className="mt-6">
            <h2 className="text-sm font-semibold text-foreground">Your top matches</h2>
            <div className="mt-3 flex flex-col gap-2">
              {scored.map(({ job, matchPct }) => (
                <Link
                  key={job.id}
                  href={`/jobs/${job.id}`}
                  className="flex items-center justify-between gap-3 rounded-xl border border-black/[0.06] p-4 transition-colors hover:border-accent/30 hover:bg-accent-soft/30"
                >
                  <span>
                    <span className="block text-sm font-semibold text-foreground">{job.title}</span>
                    <span className="mt-0.5 block text-xs text-foreground/50">
                      {job.company_name}
                      {job.salary_range ? ` · ${job.salary_range}` : ""}
                      {job.region_restriction ? ` · Open to ${job.region_restriction}` : ""}
                    </span>
                  </span>
                  {matchPct != null && (
                    <span className="flex-none rounded-full bg-accent-soft px-2.5 py-1 text-xs font-bold text-accent">
                      {matchPct}%
                    </span>
                  )}
                </Link>
              ))}
            </div>
            <Link
              href={categoryIds.length === 1 ? `/jobs?category=${categoryIds[0]}` : "/jobs"}
              className="mt-3 inline-block text-sm font-medium text-accent hover:underline"
            >
              See all {totalMatches ?? ""} matches →
            </Link>
          </div>
        )}

        {nextSteps.length > 0 && (
          <div className="mt-6 rounded-xl bg-surface p-4">
            <h2 className="text-sm font-semibold text-foreground">Next steps (optional)</h2>
            <ul className="mt-2 flex flex-col gap-1.5">
              {nextSteps.map((step) => (
                <li key={step.href}>
                  <Link href={step.href} className="text-sm text-accent hover:underline">
                    {step.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        <Link
          href="/dashboard"
          className="mt-7 block w-full rounded-full bg-accent px-5 py-3.5 text-center text-sm font-semibold text-accent-foreground shadow-sm transition-all hover:bg-accent-hover hover:shadow"
        >
          Go to my dashboard
        </Link>
      </div>
    </div>
  );
}
