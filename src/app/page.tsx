import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import JobMatchCard from "@/components/home/JobMatchCard";
import HowItWorks from "@/components/home/HowItWorks";
import CategoryBreakdown from "@/components/home/CategoryBreakdown";
import FAQSection from "@/components/home/FAQSection";
import FinalCta from "@/components/home/FinalCta";
import TopPayingBoard, { type TopPayingJob } from "@/components/home/TopPayingBoard";
import VerifiedTeamsScroller, { type HiringCompany } from "@/components/home/VerifiedTeamsScroller";
import CopilotWalkthrough from "@/components/home/CopilotWalkthrough";
import FeatureGrid from "@/components/home/FeatureGrid";
import StatsBar from "@/components/home/StatsBar";
import BrowseByLocation from "@/components/home/BrowseByLocation";
import LearnAndGrow, { type LearnPost } from "@/components/home/LearnAndGrow";
import HiringCta from "@/components/home/HiringCta";
import { extractMaxSalaryValue } from "@/lib/salary";
import { COUNTRIES } from "@/lib/eligibility";
import type { JobCategory } from "@/lib/types";

export const revalidate = 60;

// Static counts from the home page design — intentionally not wired to live
// data, per product decision.
const CATEGORY_DESIGN_COUNTS: Record<string, number> = {
  "software engineering": 12480,
  engineering: 12480,
  "customer support": 6215,
  support: 6215,
  design: 3904,
  marketing: 4118,
  "data & ai": 3377,
  "data and ai": 3377,
  sales: 2960,
  "people & hr": 1412,
  "people and hr": 1412,
  operations: 2086,
};

export default async function Home() {
  const supabase = await createClient();

  const [{ data: categories }, { data: guides }, { data: salaryJobs }] = await Promise.all([
    supabase.from("job_categories").select("id,name").order("name"),
    supabase
      .from("blog_posts")
      .select("title, slug, category, content")
      .eq("status", "published")
      .order("published_at", { ascending: false })
      .limit(2),
    supabase
      .from("jobs")
      .select("id,title,company_name,salary_range,location_type,region_restriction,posted_at,job_categories(name)")
      .eq("status", "active")
      .not("salary_range", "is", null)
      .order("posted_at", { ascending: false })
      .limit(300),
  ]);

  const learnPosts: LearnPost[] = (guides ?? []).map((g) => {
    const wordCount = (g.content ?? "").trim().split(/\s+/).filter(Boolean).length;
    return {
      slug: g.slug,
      title: g.title,
      category: g.category,
      readMinutes: Math.max(1, Math.round(wordCount / 200)),
    };
  });

  type SalaryJobRow = {
    id: string;
    title: string;
    company_name: string;
    salary_range: string | null;
    location_type: "remote" | "hybrid" | "onsite";
    region_restriction: string | null;
    posted_at: string;
    job_categories: { name: string } | { name: string }[] | null;
  };

  const salaryRankedJobs = ((salaryJobs ?? []) as SalaryJobRow[])
    .map((j) => {
      const cat = Array.isArray(j.job_categories) ? j.job_categories[0] : j.job_categories;
      return {
        id: j.id,
        title: j.title,
        company_name: j.company_name,
        salary_range: j.salary_range ?? "",
        salaryValue: extractMaxSalaryValue(j.salary_range),
        location_type: j.location_type,
        region_restriction: j.region_restriction,
        categoryName: cat?.name ?? null,
        posted_at: j.posted_at,
      };
    })
    .filter((j) => j.salaryValue > 0)
    .sort((a, b) => b.salaryValue - a.salaryValue);

  const topPayingJobs: TopPayingJob[] = salaryRankedJobs.slice(0, 12);
  const topPayingMinThreshold =
    topPayingJobs.length > 0 ? topPayingJobs[Math.min(5, topPayingJobs.length - 1)].salaryValue : 0;

  // "Verified remote teams hiring this week": the highest-paying active
  // listing per company, deduped, highest first.
  const seenCompanies = new Set<string>();
  const hiringCompanies: HiringCompany[] = [];
  for (const j of salaryRankedJobs) {
    const key = j.company_name.trim().toLowerCase();
    if (seenCompanies.has(key)) continue;
    seenCompanies.add(key);
    hiringCompanies.push({
      name: j.company_name,
      salaryLabel: j.salary_range,
    });
    if (hiringCompanies.length >= 12) break;
  }

  const categoryBreakdown = ((categories as JobCategory[] | null) ?? [])
    .map((c) => ({ id: c.id, name: c.name, count: CATEGORY_DESIGN_COUNTS[c.name.toLowerCase()] ?? 0 }))
    .filter((c) => c.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  const statsBarData = [
    { label: "live remote jobs", value: "48,213" },
    { label: "new jobs today", value: "1,920" },
    { label: "verified employers", value: "9,400" },
    { label: "of jobs show a salary", value: "100%" },
  ];

  return (
    <div>
      <section className="relative overflow-hidden bg-accent px-4 py-16 text-white sm:py-20 lg:py-24">
        <div
          aria-hidden
          className="animate-blob pointer-events-none absolute -top-24 left-1/2 h-72 w-[36rem] -translate-x-1/2 rounded-full bg-white/10 blur-3xl"
        />
        <div className="relative mx-auto grid max-w-[1280px] items-center gap-12 lg:grid-cols-[1fr_380px]">
          <div className="text-center lg:text-left">
            <span className="animate-fade-in-up inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/80">
              <span className="rounded-full bg-success-bg px-2 py-0.5 text-[10px] font-bold text-success-foreground uppercase">
                Live
              </span>
              48,213 remote jobs, checked today
            </span>
            <h1
              style={{ animationDelay: "80ms" }}
              className="animate-fade-in-up mt-5 text-4xl leading-[1.05] font-extrabold tracking-tight text-balance sm:text-5xl lg:text-6xl"
            >
              Remote jobs you can <span className="text-white/90">actually take.</span>
            </h1>
            <p
              style={{ animationDelay: "160ms" }}
              className="animate-fade-in-up mx-auto mt-5 max-w-xl text-base text-white/75 lg:mx-0"
            >
              Every job is checked to be fully remote, shows the salary, and tells you which
              countries can apply. No pay-to-apply scams.
            </p>

            <form
              action="/jobs"
              method="GET"
              style={{ animationDelay: "220ms" }}
              className="animate-fade-in-up mx-auto mt-7 flex max-w-xl flex-col gap-2 rounded-2xl bg-white p-2 shadow-xl sm:flex-row lg:mx-0"
            >
              <label className="flex flex-1 items-center gap-2.5 rounded-xl px-3 py-2 text-foreground/70">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
                  <circle cx="11" cy="11" r="7" />
                  <path d="M21 21l-4.3-4.3" />
                </svg>
                <input
                  type="search"
                  name="q"
                  aria-label="Job title, skill or company"
                  placeholder="Job title, skill or company"
                  className="w-full border-none bg-transparent text-sm text-foreground outline-none placeholder:text-foreground/40"
                />
              </label>
              <label className="flex items-center gap-2.5 rounded-xl border-t border-black/5 px-3 py-2 text-foreground/70 sm:border-t-0 sm:border-l">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
                  <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" />
                </svg>
                <select
                  name="country"
                  aria-label="Open to people in"
                  defaultValue=""
                  className="w-full border-none bg-transparent text-sm text-foreground outline-none"
                >
                  <option value="">Open to: Anywhere</option>
                  {COUNTRIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="submit"
                className="shrink-0 rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-accent-hover"
              >
                Search jobs
              </button>
            </form>
            <div
              style={{ animationDelay: "260ms" }}
              className="animate-fade-in-up mx-auto mt-3 flex max-w-xl flex-wrap items-center justify-center gap-x-2 gap-y-1.5 text-xs text-white/60 lg:mx-0 lg:justify-start"
            >
              <span>Popular:</span>
              {["Customer support", "Frontend developer", "Product designer", "Data analyst", "Virtual assistant"].map(
                (term) => (
                  <Link
                    key={term}
                    href={`/jobs?q=${encodeURIComponent(term)}`}
                    className="rounded-full border border-white/15 px-2.5 py-1 hover:border-white/30 hover:text-white"
                  >
                    {term}
                  </Link>
                ),
              )}
            </div>

            <div
              style={{ animationDelay: "320ms" }}
              className="animate-fade-in-up mt-8 flex flex-wrap items-center justify-center gap-x-10 gap-y-3 border-t border-white/10 pt-6 lg:justify-start"
            >
              {[
                { label: "Free to search and apply" },
                { label: "Salary on every job" },
                { label: "Jobs filtered to your country" },
              ].map((s) => (
                <div key={s.label} className="flex items-center gap-1.5 text-xs text-white/70">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-success-bg">
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                  {s.label}
                </div>
              ))}
            </div>
          </div>

          <div className="relative mt-4 hidden lg:mt-0 lg:block">
            <div
              aria-hidden
              className="absolute -inset-6 rounded-[2rem] bg-white/5 blur-2xl"
            />
            <span className="absolute -top-8 right-0 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-medium text-white/60">
              Matches for you · Open to: Philippines
            </span>
            <div className="relative flex flex-col gap-3">
              <JobMatchCard
                initials="BP"
                title="Customer Support Lead"
                company="Brightpath Learning"
                salary="$38k – $46k"
                matchPercent={92}
                eligibilityLabel="You can apply from your country"
              />
              <JobMatchCard
                initials="OP"
                title="Fraud Analyst"
                company="OrbitPay"
                salary="$40k – $52k"
                matchPercent={86}
                eligibilityLabel="You can apply from your country"
              />
              <JobMatchCard
                initials="KP"
                title="Operations Coordinator"
                company="Kitepost"
                salary="$30k – $36k"
                matchPercent={81}
                eligibilityLabel="You can apply from your country"
              />
            </div>
            <div className="relative mt-4 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-white/80">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9zM12 11.5a.5.5 0 1 0 0 1 .5.5 0 0 0 0-1z" />
                </svg>
                Scam-checked
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-white/80">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5" />
                </svg>
                CV tailored in 1 click
              </span>
            </div>
          </div>
        </div>
      </section>

      <VerifiedTeamsScroller companies={hiringCompanies} />

      {topPayingJobs.length > 0 && (
        <TopPayingBoard
          jobs={topPayingJobs}
          minThreshold={topPayingMinThreshold}
          totalWithSalary={salaryRankedJobs.length}
        />
      )}

      {categoryBreakdown.length > 0 && (
        <CategoryBreakdown categories={categoryBreakdown} totalJobs={48213} />
      )}

      <FeatureGrid />

      <CopilotWalkthrough />

      <HowItWorks />

      <BrowseByLocation />

      <StatsBar stats={statsBarData} />

      <HiringCta />

      <LearnAndGrow posts={learnPosts} />

      <FAQSection />
      <FinalCta jobCount={48213} />
    </div>
  );
}
