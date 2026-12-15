import type { Metadata } from "next";
import { Fragment } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import JobFilters from "@/components/JobFilters";
import JobCard, { type JobCardJob } from "@/components/JobCard";
import JobsHero from "@/components/JobsHero";
import AdSlot from "@/components/AdSlot";
import SortSelect from "@/components/SortSelect";
import type { Job, JobCategory, Skill } from "@/lib/types";
import { isLikelyEligible } from "@/lib/eligibility";
import { extractMaxSalaryValue } from "@/lib/salary";
import { saveSearchAsAlert } from "./actions";

export const metadata: Metadata = {
  title: "Browse remote jobs",
  description: "Filter remote jobs by skill, category or keyword.",
};

export const revalidate = 60;

const PAGE_SIZE = 10;

type JobsSearchParams = {
  q?: string;
  category?: string;
  skill?: string;
  type?: string;
  posted?: string;
  country?: string;
  hideRestricted?: string;
  minSalary?: string;
  sourceEmployer?: string;
  sourceFeed?: string;
  sort?: string;
  limit?: string;
};

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<JobsSearchParams>;
}) {
  const params = await searchParams;
  const supabase = await createClient();

  const [{ data: categories }, { data: skills }, { data: guides }] = await Promise.all([
    supabase.from("job_categories").select("id,name,parent_id").order("name"),
    supabase.from("skills").select("id,name,category_id").order("name"),
    supabase
      .from("blog_posts")
      .select("title, slug, category, content")
      .eq("status", "published")
      .order("published_at", { ascending: false })
      .limit(3),
  ]);

  let jobIdFilter: string[] | null = null;
  if (params.skill) {
    const { data: matches } = await supabase
      .from("job_skills")
      .select("job_id")
      .eq("skill_id", params.skill);
    jobIdFilter = (matches ?? []).map((m) => m.job_id);
    if (jobIdFilter.length === 0) jobIdFilter = ["00000000-0000-0000-0000-000000000000"];
  }

  let query = supabase
    .from("jobs")
    .select(
      "*, company:companies(verification_status), source:sources(name), job_skills(skills(name))",
    )
    .eq("status", "active")
    .order("posted_at", { ascending: false })
    .limit(200);

  if (params.category) query = query.eq("category_id", params.category);
  if (jobIdFilter) query = query.in("id", jobIdFilter);
  if (params.type) query = query.eq("location_type", params.type);
  if (params.posted) {
    const days = Number(params.posted);
    if (Number.isFinite(days) && days > 0) {
      const since = new Date();
      since.setDate(since.getDate() - days);
      query = query.gte("posted_at", since.toISOString());
    }
  }
  if (params.q) {
    query = query.or(`title.ilike.%${params.q}%,company_name.ilike.%${params.q}%`);
  }

  const { data: jobs } = await query;

  type JoinedJob = Job & {
    company: { verification_status: string } | { verification_status: string }[] | null;
    source: { name: string } | { name: string }[] | null;
    job_skills: ({ skills: { name: string } | { name: string }[] | null } | null)[] | null;
  };

  let jobCards: JobCardJob[] = ((jobs ?? []) as unknown as JoinedJob[]).map((j) => {
    const { company, source, job_skills, ...job } = j;
    const companyRow = Array.isArray(company) ? company[0] : company;
    const sourceRow = Array.isArray(source) ? source[0] : source;
    const skillNames = (job_skills ?? [])
      .map((js) => {
        if (!js?.skills) return null;
        return Array.isArray(js.skills) ? (js.skills[0]?.name ?? null) : js.skills.name;
      })
      .filter((n): n is string => !!n);
    return {
      ...job,
      companyVerified: companyRow?.verification_status === "verified",
      sourceName: sourceRow?.name ?? null,
      skills: skillNames,
    };
  });

  const hideRestricted = params.hideRestricted !== "0";
  const hiddenForRegion =
    params.country && hideRestricted
      ? jobCards.filter((j) => !isLikelyEligible(j.region_restriction, params.country!)).length
      : 0;
  if (params.country && hideRestricted) {
    jobCards = jobCards.filter((j) => isLikelyEligible(j.region_restriction, params.country!));
  }

  // "Posted by employer" = no source_id (created directly, e.g. via /manage);
  // "From partner job feeds" = scraped from a configured source.
  const showEmployerPosted = params.sourceEmployer !== "0";
  const showFeedPosted = params.sourceFeed !== "0";
  if (!showEmployerPosted || !showFeedPosted) {
    jobCards = jobCards.filter((j) =>
      j.source_id ? showFeedPosted : showEmployerPosted,
    );
  }

  const minSalary = Number(params.minSalary) || 0;
  if (minSalary > 0) {
    jobCards = jobCards.filter((j) => extractMaxSalaryValue(j.salary_range) >= minSalary);
  }

  if (params.sort === "salary") {
    jobCards = [...jobCards].sort(
      (a, b) => extractMaxSalaryValue(b.salary_range) - extractMaxSalaryValue(a.salary_range),
    );
  }

  const totalMatching = jobCards.length;
  const displayLimit = Math.max(PAGE_SIZE, Number(params.limit) || PAGE_SIZE);
  const visibleJobs = jobCards.slice(0, displayLimit);

  const buildHref = (overrides: Record<string, string>) =>
    `/jobs?${new URLSearchParams(
      Object.fromEntries(
        Object.entries({ ...params, ...overrides }).filter(
          (entry): entry is [string, string] => entry[1] != null && entry[1] !== "",
        ),
      ),
    ).toString()}`;

  const showAllHref = buildHref({ hideRestricted: "0" });
  const loadMoreHref = buildHref({ limit: String(displayLimit + PAGE_SIZE) });

  const careerGuides = (guides ?? []).map((g) => {
    const wordCount = (g.content ?? "").trim().split(/\s+/).filter(Boolean).length;
    return {
      slug: g.slug,
      title: g.title,
      category: g.category,
      readMinutes: Math.max(1, Math.round(wordCount / 200)),
    };
  });

  return (
    <div>
      <JobsHero q={params.q} country={params.country} />

      <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6">
        <p className="mb-6 text-sm text-foreground/60">
          {totalMatching} remote job{totalMatching === 1 ? "" : "s"}
          {params.country ? ` open to people in ${params.country}` : ""} matching your filters
          {hiddenForRegion > 0 && (
            <>
              {" "}
              ·{" "}
              <Link href={showAllHref} className="font-medium text-accent hover:underline">
                {hiddenForRegion} more look region-limited for {params.country} — show them
              </Link>
            </>
          )}
          {" · "}
          <Link href="/#faq" className="font-medium text-accent hover:underline">
            How we rank jobs
          </Link>
        </p>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[260px_1fr_280px]">
          <aside className="order-1">
            <JobFilters categories={(categories ?? []) as JobCategory[]} skills={(skills ?? []) as Skill[]} selected={params} />
          </aside>

          <div className="order-3 lg:order-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <form
                action={saveSearchAsAlert}
                className="animate-fade-in-up flex flex-wrap items-center gap-3 rounded-2xl border border-black/[0.06] bg-white p-4 shadow-sm"
              >
                <input type="hidden" name="q" value={params.q ?? ""} />
                <input type="hidden" name="categoryId" value={params.category ?? ""} />
                <input type="hidden" name="minSalary" value={params.minSalary ?? ""} />
                <div>
                  <h2 className="text-sm font-semibold">Save search &amp; get alerts</h2>
                  <p className="mt-0.5 text-xs text-foreground/50">We&apos;ll email you when new jobs match these filters.</p>
                </div>
                <select
                  name="frequency"
                  defaultValue="daily"
                  className="rounded-full border border-black/10 bg-white px-3 py-1.5 text-xs text-foreground/70 outline-none focus:border-accent"
                >
                  <option value="instant">Instant</option>
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                </select>
                <button
                  type="submit"
                  className="rounded-full bg-accent px-4 py-1.5 text-xs font-semibold text-accent-foreground shadow-sm transition-colors hover:bg-accent-hover"
                >
                  Save search
                </button>
              </form>
              <div className="flex items-center gap-2 text-sm">
                <label className="text-foreground/50">Sort</label>
                <form method="get">
                  {Object.entries(params)
                    .filter(([k, v]) => k !== "sort" && v != null && v !== "")
                    .map(([k, v]) => (
                      <input key={k} type="hidden" name={k} value={v} />
                    ))}
                  <SortSelect defaultValue={params.sort ?? "newest"} />
                </form>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4">
              {visibleJobs.length === 0 && (
                <p className="text-sm text-foreground/60">
                  No jobs match those filters yet. Try clearing a filter.
                </p>
              )}
              {visibleJobs.map((job, i) => (
                <Fragment key={job.id}>
                  <JobCard job={job} index={i} country={params.country} />
                  {i === 2 && <AdSlot slot="jobs-listing-mid" />}
                </Fragment>
              ))}
            </div>

            {totalMatching > displayLimit && (
              <div className="mt-6 text-center">
                <Link
                  href={loadMoreHref}
                  className="inline-block rounded-full border border-accent px-6 py-2.5 text-sm font-medium text-accent transition-colors hover:bg-accent-soft"
                >
                  Load more jobs
                </Link>
              </div>
            )}
          </div>

          <aside className="order-2 flex flex-col gap-4 lg:order-3">
            <div className="animate-fade-in-up rounded-2xl bg-accent p-5 text-white">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 5h16v14H4zM4 6l8 7 8-7" />
                </svg>
              </span>
              <h2 className="mt-3 text-sm font-semibold">Get new jobs by email</h2>
              <p className="mt-1 text-xs text-white/70">
                We send only jobs {params.country ? `open to people in ${params.country}` : "that match your search"}.
              </p>
              <form className="mt-3 flex flex-col gap-2">
                <input
                  type="email"
                  placeholder="you@example.com"
                  className="w-full rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm text-white outline-none placeholder:text-white/50 focus:border-white/40"
                />
                <select className="w-full rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm text-white outline-none">
                  <option className="text-foreground">Daily</option>
                  <option className="text-foreground">Weekly</option>
                  <option className="text-foreground">Instant</option>
                </select>
                <button
                  type="button"
                  className="rounded-full bg-amber-500 px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-amber-600"
                >
                  Create alert
                </button>
              </form>
              <p className="mt-2 text-[11px] text-white/50">
                Coming soon — not wired up yet. Only job alerts, no other marketing.{" "}
                <Link href="/privacy" className="underline">
                  Privacy policy
                </Link>
              </p>
            </div>

            {careerGuides.length > 0 && (
              <div className="animate-fade-in-up rounded-2xl border border-black/[0.06] bg-white p-5 shadow-sm">
                <h2 className="text-sm font-semibold">Career guides</h2>
                <div className="mt-3 flex flex-col gap-3">
                  {careerGuides.map((g) => (
                    <Link
                      key={g.slug}
                      href={`/blog/${g.slug}`}
                      className="group block text-sm font-medium text-foreground transition-colors hover:text-accent"
                    >
                      {g.title}
                      <span className="mt-0.5 block text-xs font-normal text-foreground/40">
                        {g.readMinutes} min read
                      </span>
                    </Link>
                  ))}
                </div>
                <Link href="/blog" className="mt-3 inline-block text-sm font-medium text-accent hover:underline">
                  All guides →
                </Link>
              </div>
            )}

            <div className="animate-fade-in-up rounded-2xl bg-warning-bg p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-foreground">No CV yet?</h2>
                <span className="rounded-full bg-black/5 px-2 py-0.5 text-[10px] font-semibold text-foreground/40 uppercase">
                  Preview
                </span>
              </div>
              <p className="mt-1 text-sm text-foreground/60">
                Build one from a template, then use it for Quick apply on any listing.
              </p>
              <button
                type="button"
                className="mt-3 rounded-full bg-sidebar px-3.5 py-2 text-sm font-medium text-white"
              >
                Open CV builder
              </button>
            </div>

            <div className="animate-fade-in-up rounded-2xl bg-sidebar p-5 text-white">
              <h2 className="text-sm font-semibold">Hiring remotely?</h2>
              <p className="mt-1 text-sm text-sidebar-foreground">
                Post your open role and reach job seekers who only want remote work.
              </p>
              <Link
                href="/signup"
                className="mt-3 inline-block rounded-full bg-accent px-3.5 py-2 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover"
              >
                Post a job
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
