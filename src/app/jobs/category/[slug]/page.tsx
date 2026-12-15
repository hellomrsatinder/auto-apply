import type { Metadata } from "next";
import { Fragment } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import JobCard, { type JobCardJob } from "@/components/JobCard";
import AdSlot from "@/components/AdSlot";
import JobAlertsBanner from "@/components/JobAlertsBanner";
import type { Job } from "@/lib/types";
import { REGION_BUCKETS, matchesRegionBucket } from "@/lib/eligibility";
import { slugify } from "@/lib/blogContent";

export const revalidate = 60;

const PAGE_SIZE = 6;

async function getCategory(slug: string) {
  const supabase = await createClient();
  const { data: categories } = await supabase.from("job_categories").select("id, name");
  return (categories ?? []).find((c) => slugify(c.name) === slug) ?? null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategory(slug);
  if (!category) return { title: "Category not found" };
  return {
    title: `Remote ${category.name} jobs`,
    description: `Browse remote ${category.name.toLowerCase()} jobs, checked today.`,
  };
}

export default async function JobCategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ region?: string; sort?: string; limit?: string }>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const category = await getCategory(slug);
  if (!category) notFound();

  const region = REGION_BUCKETS.find((r) => r.key === sp.region) ?? REGION_BUCKETS[0];
  const supabase = await createClient();

  const [{ data: jobs }, { data: otherCategories }] = await Promise.all([
    supabase
      .from("jobs")
      .select("*, company:companies(verification_status), job_skills(skills(name))")
      .eq("status", "active")
      .eq("category_id", category.id)
      .order(sp.sort === "salary" ? "salary_range" : "posted_at", { ascending: false })
      .limit(300),
    supabase.from("job_categories").select("id, name").neq("id", category.id).order("name"),
  ]);

  type JoinedJob = Job & {
    company: { verification_status: string } | { verification_status: string }[] | null;
    job_skills: ({ skills: { name: string } | { name: string }[] | null } | null)[] | null;
  };

  const allCards: JobCardJob[] = ((jobs ?? []) as unknown as JoinedJob[]).map((j) => {
    const { company, job_skills, ...job } = j;
    const companyRow = Array.isArray(company) ? company[0] : company;
    const skillNames = (job_skills ?? [])
      .map((js) => {
        if (!js?.skills) return null;
        return Array.isArray(js.skills) ? (js.skills[0]?.name ?? null) : js.skills.name;
      })
      .filter((n): n is string => !!n);
    return { ...job, companyVerified: companyRow?.verification_status === "verified", skills: skillNames };
  });

  const filtered = allCards.filter((j) => matchesRegionBucket(j.region_restriction, region.key));
  const displayLimit = Math.max(PAGE_SIZE, Number(sp.limit) || PAGE_SIZE);
  const visible = filtered.slice(0, displayLimit);

  const skillCounts = new Map<string, number>();
  for (const j of allCards) {
    for (const s of j.skills ?? []) skillCounts.set(s, (skillCounts.get(s) ?? 0) + 1);
  }
  const topSkills = [...skillCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([s]) => s);

  function hrefFor(overrides: Record<string, string | undefined>) {
    const next = new URLSearchParams();
    const merged = { region: region.key, sort: sp.sort, limit: sp.limit, ...overrides };
    for (const [k, v] of Object.entries(merged)) if (v) next.set(k, v);
    const qs = next.toString();
    return `/jobs/category/${slug}${qs ? `?${qs}` : ""}`;
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <nav className="text-sm text-foreground/50">
        <Link href="/" className="hover:text-foreground">
          Home
        </Link>{" "}
        ›{" "}
        <Link href="/jobs" className="hover:text-foreground">
          Remote jobs
        </Link>{" "}
        › <span className="text-foreground/70">{category.name}</span>
      </nav>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight">Remote {category.name} jobs</h1>
      <p className="mt-2 text-sm text-foreground/60">
        <span className="font-semibold text-foreground">
          {allCards.length} fully remote job{allCards.length === 1 ? "" : "s"}
        </span>
        , checked today. Every job shows a salary range when the employer gave one, and which
        countries can apply.
      </p>

      <div className="mt-5 flex flex-wrap gap-2">
        {REGION_BUCKETS.map((r) => (
          <Link
            key={r.key}
            href={hrefFor({ region: r.key, limit: undefined })}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
              region.key === r.key ? "bg-accent text-white" : "border border-black/10 text-foreground/70 hover:bg-black/[0.03]"
            }`}
          >
            {r.label}
          </Link>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_280px]">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-foreground/60">
              Showing {filtered.length} job{filtered.length === 1 ? "" : "s"} open to {region.label.toLowerCase()}
            </p>
            <div className="flex items-center gap-2 text-sm">
              <span className="text-foreground/50">Sort:</span>
              <Link href={hrefFor({ sort: undefined })} className={sp.sort !== "salary" ? "font-semibold text-accent" : "text-foreground/60 hover:underline"}>
                Newest
              </Link>
              <Link href={hrefFor({ sort: "salary" })} className={sp.sort === "salary" ? "font-semibold text-accent" : "text-foreground/60 hover:underline"}>
                Highest salary
              </Link>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-4">
            {visible.length === 0 && (
              <p className="text-sm text-foreground/60">No jobs match that filter right now — try a different region.</p>
            )}
            {visible.map((job, i) => (
              <Fragment key={job.id}>
                <JobCard job={job} index={i} />
                {i === 3 && <AdSlot slot="category-listing-mid" />}
              </Fragment>
            ))}
          </div>

          {filtered.length > displayLimit && (
            <div className="mt-6 text-center">
              <Link
                href={hrefFor({ limit: String(displayLimit + PAGE_SIZE) })}
                className="inline-block rounded-full border border-black/10 px-6 py-2.5 text-sm font-medium transition-colors hover:bg-black/[0.03]"
              >
                Show more jobs
              </Link>
            </div>
          )}

          <div className="mt-8 rounded-2xl border border-black/[0.06] bg-white p-5 shadow-sm">
            <h2 className="font-semibold text-foreground">About remote {category.name.toLowerCase()} jobs</h2>
            {topSkills.length > 0 ? (
              <p className="mt-1.5 text-sm text-foreground/60">
                Skills most often tagged on current {category.name.toLowerCase()} listings:{" "}
                <span className="font-medium text-foreground">{topSkills.join(", ")}</span>.
              </p>
            ) : (
              <p className="mt-1.5 text-sm text-foreground/60">
                Not enough skill-tagged listings yet to show a trend here.
              </p>
            )}
            <p className="mt-2 text-sm text-foreground/60">
              Check the &quot;Open to&quot; line on each job before applying — it&apos;s the real
              region or time zone the employer listed, not a guess.
            </p>
          </div>

          <div className="mt-6 rounded-2xl border border-black/[0.06] bg-white p-5 shadow-sm">
            <h2 className="font-semibold text-foreground">Frequently asked</h2>
            <div className="mt-3 border-t border-black/[0.06] pt-3">
              <p className="font-medium">Can I apply from any country?</p>
              <p className="mt-1 text-sm text-foreground/60">
                Only to jobs marked &quot;Anywhere.&quot; Others list the countries or time zones the
                employer can hire in — check the job before applying.
              </p>
            </div>
            <div className="mt-3 border-t border-black/[0.06] pt-3">
              <p className="font-medium">Are these jobs checked?</p>
              <p className="mt-1 text-sm text-foreground/60">
                Every job is reviewed and tagged remote, hybrid, or onsite before it goes live, and
                reported listings get pulled. That catches most problems, not every one — see our{" "}
                <Link href="/blog/how-to-spot-a-fake-remote-job-offer" className="text-accent hover:underline">
                  guide on spotting fake offers
                </Link>
                . Look for the Verified badge for employers who&apos;ve completed company checks —
                today that&apos;s still rare, since verification isn&apos;t self-serve yet.
              </p>
            </div>
          </div>
        </div>

        <aside className="flex flex-col gap-4">
          <div className="animate-fade-in-up rounded-2xl bg-accent p-5 text-white shadow-sm">
            <h2 className="text-base font-bold">Get these jobs by email</h2>
            <p className="mt-1.5 text-sm text-white/70">
              New {category.name.toLowerCase()} jobs open to you, daily or weekly.
            </p>
            <form className="mt-3 flex flex-col gap-2">
              <input
                type="email"
                placeholder="you@example.com"
                className="w-full rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm text-white outline-none placeholder:text-white/50 focus:border-white/40"
              />
              <button
                type="button"
                className="rounded-full bg-white px-3.5 py-2 text-sm font-semibold text-accent"
              >
                Create alert
              </button>
            </form>
            <p className="mt-2 text-[11px] text-white/50">Coming soon — not wired up yet.</p>
          </div>

          <AdSlot slot="category-sidebar" />

          {(otherCategories ?? []).length > 0 && (
            <div className="animate-fade-in-up rounded-2xl border border-black/[0.06] bg-white p-5 shadow-sm">
              <h2 className="text-sm font-semibold">Related categories</h2>
              <ul className="mt-3 flex flex-col gap-2 text-sm">
                {otherCategories?.map((c) => (
                  <li key={c.id}>
                    <Link href={`/jobs/category/${slugify(c.name)}`} className="text-accent hover:underline">
                      {c.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>

      <div className="mt-8">
        <JobAlertsBanner />
      </div>
    </div>
  );
}
