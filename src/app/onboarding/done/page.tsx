import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { scoreJob, flattenJobSkills } from "@/lib/matching";
import OnboardingShell from "@/components/OnboardingShell";

export const metadata = { title: "All set" };

const CANDIDATE_POOL_SIZE = 20;
const TOP_MATCHES = 3;
const AVATAR_COLORS = ["#9B51E0", "#40189D", "#F2994A"];

function initials(name: string) {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? parts[0]?.[1] ?? "")).toUpperCase();
}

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
    <OnboardingShell step={8}>
      <div className="flex flex-col gap-2.5">
        <h1 className="m-0 text-[32px] font-extrabold tracking-[-0.6px] text-foreground">You&apos;re all set, {firstName}</h1>
        <p className="m-0 max-w-[620px] text-base leading-relaxed text-muted">
          Here are the jobs that fit you best right now. We&apos;ll email you new ones every day.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3.5 rounded-[18px] bg-success-bg px-5 py-[18px]">
        <span aria-hidden="true" className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-success-foreground text-white">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        </span>
        <span className="min-w-[300px] flex-1 text-[15px] font-medium text-success-foreground">
          Your profile is ready.{" "}
          {totalMatches != null
            ? `We found ${totalMatches} job${totalMatches === 1 ? "" : "s"}${profile?.location ? ` open to people in ${profile.location}` : ""} that match you.`
            : "Here are jobs that fit you."}
        </span>
      </div>

      {scored.length > 0 && (
        <div className="flex flex-col gap-2.5">
          <span className="text-[15px] font-semibold text-foreground">Your top matches</span>
          {scored.map(({ job, matchPct }, i) => (
            <Link
              key={job.id}
              href={`/jobs/${job.id}`}
              className="flex flex-wrap items-center gap-3.5 rounded-2xl border border-border p-4 text-muted no-underline"
            >
              <span
                aria-hidden="true"
                className="flex h-11 w-11 flex-none items-center justify-center rounded-xl font-bold text-white"
                style={{ background: AVATAR_COLORS[i % AVATAR_COLORS.length] }}
              >
                {initials(job.company_name)}
              </span>
              <span className="flex min-w-[240px] flex-1 flex-col gap-0.5">
                <span className="text-[15px] font-semibold text-foreground">{job.title}</span>
                <span className="text-[13px] text-muted">
                  {job.company_name}
                  {job.salary_range ? ` · ${job.salary_range}` : ""}
                  {job.region_restriction ? ` · Open to ${job.region_restriction}` : ""}
                </span>
              </span>
              {matchPct != null && <span className="text-[15px] font-bold text-accent">{matchPct}% match</span>}
            </Link>
          ))}
        </div>
      )}

      {nextSteps.length > 0 && (
        <div className="flex flex-col gap-2.5">
          <span className="text-[15px] font-semibold text-foreground">Next steps (optional)</span>
          {nextSteps.map((step) => (
            <Link
              key={step.href}
              href={step.href}
              className="flex items-center justify-between gap-2.5 rounded-[14px] bg-background px-4 py-3.5 text-sm font-medium text-foreground no-underline"
            >
              <span>{step.label}</span>
              <span className="text-accent">→</span>
            </Link>
          ))}
        </div>
      )}

      <div className="flex flex-wrap gap-2.5">
        <Link
          href={categoryIds.length === 1 ? `/jobs?category=${categoryIds[0]}` : "/jobs"}
          className="rounded-xl bg-accent px-[26px] py-3.5 text-[15px] font-semibold text-accent-foreground no-underline transition-colors hover:bg-accent-hover"
        >
          See all {totalMatches ?? ""} matches
        </Link>
        <Link
          href="/dashboard"
          className="rounded-xl border border-input-border bg-white px-[21px] py-3 text-[15px] font-semibold text-foreground no-underline"
        >
          Go to my dashboard
        </Link>
      </div>
    </OnboardingShell>
  );
}
