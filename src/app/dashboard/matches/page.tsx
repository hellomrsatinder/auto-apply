import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/supabase/currentUser";
import { scoreJob, flattenJobSkills, type JobSkillsJoin } from "@/lib/matching";
import type { Job } from "@/lib/types";
import SaveToggleButton from "./SaveToggleButton";
import AskEmployerButton from "./AskEmployerButton";

export const metadata = { title: "Job matches" };

type JobRow = Job & { job_skills: JobSkillsJoin };

export default async function MatchesPage({ searchParams }: { searchParams: Promise<{ job?: string }> }) {
  const { user, role } = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard/matches");
  if (role !== "job_seeker") redirect("/dashboard");

  const { job: selectedId } = await searchParams;
  const supabase = await createClient();

  const [{ data: jobs }, { data: seekerSkillRows }, { data: savedRows }] = await Promise.all([
    supabase
      .from("jobs")
      .select("*, job_skills(skill_id, skills(name))")
      .eq("status", "active")
      .order("posted_at", { ascending: false })
      .limit(100),
    supabase.from("profile_skills").select("skill_id").eq("profile_id", user.id),
    supabase.from("saved_jobs").select("job_id").eq("job_seeker_id", user.id),
  ]);

  const seekerSkillIds = new Set((seekerSkillRows ?? []).map((r) => r.skill_id));
  const savedJobIds = new Set((savedRows ?? []).map((r) => r.job_id));

  const scored = ((jobs ?? []) as unknown as JobRow[])
    .map((j) => {
      const { job_skills, ...job } = j;
      const score = scoreJob(flattenJobSkills(job_skills), seekerSkillIds);
      return { job: job as Job, ...score, saved: savedJobIds.has(j.id) };
    })
    .sort((a, b) => (b.matchPct ?? -1) - (a.matchPct ?? -1));

  const selected = scored.find((s) => s.job.id === selectedId) ?? scored[0] ?? null;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Job matches</h1>
          <p className="mt-1 text-sm text-foreground/60">
            {scored.length} open job{scored.length === 1 ? "" : "s"}, ranked by overlap with the skills on your profile.
          </p>
        </div>
        <Link href="/dashboard/alerts" className="text-sm font-medium text-accent hover:underline">
          Get these by email →
        </Link>
      </div>

      {scored.length === 0 ? (
        <p className="mt-6 text-sm text-foreground/60">No active jobs right now - check back soon.</p>
      ) : (
        <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-[1fr_1.1fr]">
          <div className="flex max-h-[75vh] flex-col gap-2 overflow-y-auto pr-1">
            {scored.map(({ job, matchPct, saved }) => (
              <Link
                key={job.id}
                href={`/dashboard/matches?job=${job.id}`}
                className={`rounded-xl border p-4 shadow-sm transition-colors ${
                  selected?.job.id === job.id ? "border-accent bg-accent-soft" : "border-black/[0.06] bg-white hover:bg-surface"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{job.title}</p>
                    <p className="text-sm text-foreground/60">{job.company_name}</p>
                  </div>
                  {matchPct !== null && (
                    <span className="shrink-0 rounded-full bg-accent px-2.5 py-1 text-xs font-semibold text-white">
                      {matchPct}%
                    </span>
                  )}
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-foreground/60">
                  <span className="rounded-full bg-background px-2 py-0.5">{job.location_type}</span>
                  {job.salary_range && <span>{job.salary_range}</span>}
                  {saved && <span className="font-medium text-accent">In apply queue</span>}
                </div>
              </Link>
            ))}
          </div>

          {selected && (
            <div className="rounded-xl border border-black/[0.06] bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold tracking-tight">{selected.job.title}</h2>
                  <p className="text-sm text-foreground/60">
                    {selected.job.company_name} · {selected.job.location_type}
                    {selected.job.region_restriction ? ` · ${selected.job.region_restriction}` : ""}
                  </p>
                </div>
                {selected.matchPct !== null && (
                  <span className="shrink-0 rounded-full bg-accent-soft px-3 py-1.5 text-sm font-semibold text-accent">
                    {selected.matchPct}% match
                  </span>
                )}
              </div>

              <div className="mt-3 flex flex-wrap gap-2 text-sm">
                {selected.job.salary_range && (
                  <span className="rounded-full bg-background px-3 py-1 text-foreground/70">{selected.job.salary_range}</span>
                )}
                <Link href="/dashboard/salary" className="rounded-full bg-background px-3 py-1 text-accent hover:underline">
                  See salary insights →
                </Link>
              </div>

              {(selected.matchedSkills.length > 0 || selected.missingSkills.length > 0) && (
                <div className="mt-5">
                  <h3 className="text-sm font-semibold">Why you match</h3>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {selected.matchedSkills.map((s) => (
                      <span key={s} className="rounded-full bg-success-bg px-2.5 py-1 text-xs font-medium text-success-foreground">
                        {s}
                      </span>
                    ))}
                    {selected.missingSkills.map((s) => (
                      <span key={s} className="rounded-full bg-warning-bg px-2.5 py-1 text-xs font-medium text-warning-foreground">
                        {s} (gap)
                      </span>
                    ))}
                  </div>
                  {selected.missingSkills.length > 0 && (
                    <Link href="/dashboard/learn" className="mt-2 inline-block text-xs font-medium text-accent hover:underline">
                      Close these gaps in Learn →
                    </Link>
                  )}
                </div>
              )}

              <div className="mt-5">
                <h3 className="text-sm font-semibold">Full description</h3>
                <p className="mt-2 whitespace-pre-line text-sm text-foreground/70">{selected.job.description}</p>
              </div>

              <div className="mt-6 flex flex-wrap gap-2 border-t border-black/[0.06] pt-5">
                <SaveToggleButton jobId={selected.job.id} saved={selected.saved} />
                <Link
                  href={`/dashboard/cv?job=${selected.job.id}`}
                  className="rounded-md border border-black/10 px-4 py-2 text-sm font-medium transition-colors hover:bg-black/[0.03]"
                >
                  Tailor my CV
                </Link>
                {selected.job.company_id && <AskEmployerButton jobId={selected.job.id} />}
                <Link
                  href={`/jobs/${selected.job.id}`}
                  className="ml-auto rounded-md px-4 py-2 text-sm font-medium text-accent hover:underline"
                >
                  View full posting →
                </Link>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
