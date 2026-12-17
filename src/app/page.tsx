import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import JobMatchCard from "@/components/home/JobMatchCard";
import HowItWorks from "@/components/home/HowItWorks";
import CategoryBreakdown from "@/components/home/CategoryBreakdown";
import FAQSection from "@/components/home/FAQSection";
import FinalCta from "@/components/home/FinalCta";
import LatestJobsBoard, { type LatestJob } from "@/components/home/LatestJobsBoard";
import VerifiedTeamsScroller, { type HiringCompany } from "@/components/home/VerifiedTeamsScroller";
import AiToolsSection from "@/components/home/AiToolsSection";
import FeatureGrid from "@/components/home/FeatureGrid";
import StatsBar from "@/components/home/StatsBar";
import BrowseByLocation, { BROWSE_LOCATIONS } from "@/components/home/BrowseByLocation";
import HiringCta from "@/components/home/HiringCta";
import CareerGuides, { type CareerGuidePost } from "@/components/home/CareerGuides";
import NewsletterCta from "@/components/home/NewsletterCta";
import { extractMaxSalaryValue } from "@/lib/salary";
import { COUNTRIES, isLikelyEligible, isWorldwideRegion, matchesRegionBucket } from "@/lib/eligibility";
import type { JobCategory } from "@/lib/types";

export const revalidate = 60;

// Fixed category list from the home page design, shown in full regardless
// of which categories currently exist in the job_categories table - but
// each one's count below is always the real count of active jobs matching
// it, never a placeholder number.
const CATEGORY_DESIGN_LIST: { name: string; matchNames: string[] }[] = [
  { name: "Software engineering", matchNames: ["software engineering", "engineering"] },
  { name: "Customer support", matchNames: ["customer support", "support"] },
  { name: "Design", matchNames: ["design"] },
  { name: "Marketing", matchNames: ["marketing"] },
  { name: "Data & AI", matchNames: ["data & ai", "data and ai"] },
  { name: "Sales", matchNames: ["sales"] },
  { name: "People & HR", matchNames: ["people & hr", "people and hr"] },
  { name: "Operations", matchNames: ["operations"] },
];

export default async function Home() {
  const supabase = await createClient();

  const since24h = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

  const [
    { data: categories },
    { data: guides },
    { data: salaryJobs },
    { data: activeJobsForCategoryCount },
    { data: activeJobRegions },
    { count: activeJobCount },
    { count: newJobsTodayCount },
    { count: jobsWithSalaryCount },
    { count: verifiedEmployerCount },
  ] = await Promise.all([
    supabase.from("job_categories").select("id,name").order("name"),
    supabase
      .from("blog_posts")
      .select("title, slug, category, content, profiles(full_name)")
      .eq("status", "published")
      .order("published_at", { ascending: false })
      .limit(3),
    supabase
      .from("jobs")
      .select("id,title,company_name,salary_range,location_type,region_restriction,posted_at,job_categories(name)")
      .eq("status", "active")
      .not("salary_range", "is", null)
      .order("posted_at", { ascending: false })
      .limit(300),
    supabase.from("jobs").select("title,category_id").eq("status", "active"),
    supabase.from("jobs").select("region_restriction").eq("status", "active"),
    supabase.from("jobs").select("id", { count: "exact", head: true }).eq("status", "active"),
    supabase.from("jobs").select("id", { count: "exact", head: true }).eq("status", "active").gte("posted_at", since24h),
    supabase.from("jobs").select("id", { count: "exact", head: true }).eq("status", "active").not("salary_range", "is", null),
    supabase.from("companies").select("id", { count: "exact", head: true }).eq("verification_status", "verified"),
  ]);

  // Real counts from the DB, not placeholder marketing figures - a fresh
  // load or a failed query here always reflects what's actually live, even
  // while volume is still ramping up.
  const liveJobCount = activeJobCount ?? 0;
  const salaryShownPct = liveJobCount > 0 ? Math.round(((jobsWithSalaryCount ?? 0) / liveJobCount) * 100) : 0;

  type GuideRow = {
    title: string;
    slug: string;
    category: string | null;
    content: string | null;
    profiles: { full_name: string | null } | { full_name: string | null }[] | null;
  };

  const guideRows = (guides ?? []) as unknown as GuideRow[];

  function guideReadMinutes(content: string | null) {
    const wordCount = (content ?? "").trim().split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.round(wordCount / 200));
  }

  const careerGuidePosts: CareerGuidePost[] = guideRows.slice(0, 3).map((g) => {
    const author = Array.isArray(g.profiles) ? g.profiles[0] : g.profiles;
    return {
      slug: g.slug,
      title: g.title,
      category: g.category,
      readMinutes: guideReadMinutes(g.content),
      authorName: author?.full_name ?? "Remotely Jobs team",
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

  const topPayingJobs: LatestJob[] = salaryRankedJobs.slice(0, 12);

  // "Remote teams hiring this week": the highest-paying active listing per
  // company, deduped, highest first. Not filtered by verification_status -
  // most companies aren't verified yet, so this never claims to be.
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

  const liveCategories = (categories as JobCategory[] | null) ?? [];
  const categoryJobRows = (activeJobsForCategoryCount ?? []) as { title: string; category_id: string | null }[];
  const categoryBreakdown = CATEGORY_DESIGN_LIST.map((c) => {
    const match = liveCategories.find((cat) => c.matchNames.includes(cat.name.toLowerCase()));
    const count = match
      ? categoryJobRows.filter((j) => j.category_id === match.id).length
      : categoryJobRows.filter((j) => {
          const haystack = j.title.toLowerCase();
          return c.matchNames.some((m) => haystack.includes(m));
        }).length;
    return { id: match?.id ?? null, name: c.name, count };
  });

  const regionRows = (activeJobRegions ?? []) as { region_restriction: string | null }[];
  const CONTINENT_BUCKETS: Record<string, string> = { Europe: "europe", "Latin America": "latin-america" };
  const locationCounts: Record<string, number> = Object.fromEntries(
    BROWSE_LOCATIONS.map((loc) => {
      const bucket = CONTINENT_BUCKETS[loc.label];
      const count = bucket
        ? regionRows.filter((j) => matchesRegionBucket(j.region_restriction, bucket)).length
        : loc.country === null
          ? regionRows.filter((j) => isWorldwideRegion(j.region_restriction)).length
          : regionRows.filter((j) => isLikelyEligible(j.region_restriction, loc.country)).length;
      return [loc.label, count];
    }),
  );

  const statsBarData = [
    { label: "live remote jobs", value: liveJobCount.toLocaleString() },
    { label: "new jobs today", value: (newJobsTodayCount ?? 0).toLocaleString() },
    { label: "verified employers", value: (verifiedEmployerCount ?? 0).toLocaleString() },
    { label: "of jobs show a salary", value: `${salaryShownPct}%` },
  ];

  return (
    <div>
      <section className="relative overflow-hidden bg-background px-4 py-16 sm:py-20 lg:py-24">
        <div className="relative mx-auto grid max-w-[1280px] items-center gap-12 lg:grid-cols-[1fr_460px]">
          <div className="text-center lg:text-left">
            <span className="animate-fade-in-up inline-flex items-center gap-2 rounded-full border border-border bg-white px-3 py-1 text-xs font-medium text-foreground/70">
              <span className="rounded-full bg-success-bg px-2 py-0.5 text-[10px] font-bold text-success-foreground uppercase">
                Live
              </span>
              {liveJobCount.toLocaleString()} remote jobs, checked today
            </span>
            <h1
              style={{ animationDelay: "80ms" }}
              className="animate-fade-in-up mt-5 text-4xl leading-[1.05] font-extrabold tracking-tight text-balance sm:text-5xl lg:text-6xl"
            >
              Remote jobs you can <span className="text-accent">actually take.</span>
            </h1>
            <p
              style={{ animationDelay: "160ms" }}
              className="animate-fade-in-up mx-auto mt-5 max-w-xl text-base text-muted lg:mx-0"
            >
              Every job is checked to be fully remote, shows the salary when the employer gave
              one, and tells you which countries can apply. No pay-to-apply scams.
            </p>

            <form
              action="/jobs"
              method="GET"
              style={{ animationDelay: "220ms" }}
              className="animate-fade-in-up mx-auto mt-7 flex max-w-xl flex-col gap-2 rounded-2xl border border-border bg-white p-2 shadow-sm sm:flex-row lg:mx-0"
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
              className="animate-fade-in-up mx-auto mt-3 flex max-w-xl flex-wrap items-center justify-center gap-x-2 gap-y-1.5 text-xs text-muted lg:mx-0 lg:justify-start"
            >
              <span>Popular:</span>
              {["Customer support", "Frontend developer", "Product designer", "Data analyst", "Virtual assistant"].map(
                (term) => (
                  <Link
                    key={term}
                    href={`/jobs?q=${encodeURIComponent(term)}`}
                    className="rounded-full border border-border px-2.5 py-1 hover:border-accent/30 hover:text-accent"
                  >
                    {term}
                  </Link>
                ),
              )}
            </div>

            <div
              style={{ animationDelay: "320ms" }}
              className="animate-fade-in-up mt-8 flex flex-wrap items-center justify-center gap-x-10 gap-y-3 border-t border-border pt-6 lg:justify-start"
            >
              {[
                { label: "Free to search and apply" },
                { label: "Salary shown when provided by the employer" },
                { label: "Jobs filtered to your country" },
              ].map((s) => (
                <div key={s.label} className="flex items-center gap-1.5 text-xs text-foreground/70">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-success-foreground">
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                  {s.label}
                </div>
              ))}
            </div>
          </div>

          <div className="relative mt-4 hidden lg:mt-0 lg:block">
            <div className="rounded-[1.75rem] border border-border bg-background p-6">
              <div className="flex items-center justify-between">
                <span className="text-lg font-bold text-foreground">Matches for you</span>
                <span className="text-base text-muted">Open to: Anywhere</span>
              </div>
              <div className="relative mt-4 flex flex-col gap-4">
                <JobMatchCard
                  initials="BP"
                  title="Customer Support Lead"
                  company="Brightpath Learning"
                  salary="$38k – $46k"
                  matchPercent={92}
                  eligibilityLabel="You can apply from your country"
                  featured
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
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-3 py-1.5 text-xs font-medium text-foreground/70">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9zM12 11.5a.5.5 0 1 0 0 1 .5.5 0 0 0 0-1z" />
                  </svg>
                  Report a job in one click
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-3 py-1.5 text-xs font-medium text-foreground/70">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5" />
                  </svg>
                  CV tailored in 1 click
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <VerifiedTeamsScroller companies={hiringCompanies} />

      {topPayingJobs.length > 0 && (
        <LatestJobsBoard jobs={topPayingJobs} totalWithSalary={salaryRankedJobs.length} />
      )}

      {categoryBreakdown.length > 0 && (
        <CategoryBreakdown categories={categoryBreakdown} />
      )}

      <FeatureGrid />

      <AiToolsSection />

      <HowItWorks />

      <BrowseByLocation counts={locationCounts} />

      <StatsBar stats={statsBarData} />

      <HiringCta />

      <CareerGuides posts={careerGuidePosts} />

      <FAQSection />
      <FinalCta />
      <NewsletterCta />
    </div>
  );
}
