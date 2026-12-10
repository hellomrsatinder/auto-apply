import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import AdSlot from "@/components/AdSlot";
import TrustStrip from "@/components/home/TrustStrip";
import CvScoreCard from "@/components/home/CvScoreCard";
import JobMatchCard from "@/components/home/JobMatchCard";
import ApplyQueueCard from "@/components/home/ApplyQueueCard";
import HowItWorks from "@/components/home/HowItWorks";
import CategoryBreakdown from "@/components/home/CategoryBreakdown";
import ComparisonTable from "@/components/home/ComparisonTable";
import FAQSection from "@/components/home/FAQSection";
import FinalCta from "@/components/home/FinalCta";
import TopPayingBoard, { type TopPayingJob } from "@/components/home/TopPayingBoard";
import CopilotWalkthrough from "@/components/home/CopilotWalkthrough";
import FeatureGrid from "@/components/home/FeatureGrid";
import StatsBar from "@/components/home/StatsBar";
import LearnAndGrow, { type LearnPost } from "@/components/home/LearnAndGrow";
import Testimonials from "@/components/home/Testimonials";
import FreeToolsSection from "@/components/home/FreeToolsSection";
import HiringCta from "@/components/home/HiringCta";
import { extractMaxSalaryValue } from "@/lib/salary";
import type { JobCategory } from "@/lib/types";

export const revalidate = 60;

export default async function Home() {
  const supabase = await createClient();
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const [
    { count: jobCount },
    { count: companyCount },
    { count: postedTodayCount },
    { data: categories },
    { data: activeJobCategories },
    { data: guides },
    { data: salaryJobs },
    { count: salaryJobCount },
  ] = await Promise.all([
    supabase.from("jobs").select("*", { count: "exact", head: true }).eq("status", "active"),
    supabase.from("companies").select("*", { count: "exact", head: true }),
    supabase
      .from("jobs")
      .select("*", { count: "exact", head: true })
      .eq("status", "active")
      .gte("posted_at", startOfToday.toISOString()),
    supabase.from("job_categories").select("id,name").order("name"),
    supabase.from("jobs").select("category_id").eq("status", "active"),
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
      .limit(200),
    supabase
      .from("jobs")
      .select("*", { count: "exact", head: true })
      .eq("status", "active")
      .not("salary_range", "is", null),
  ]);

  const stats = [
    { label: "remote jobs live", value: jobCount ?? 0 },
    { label: "companies hiring", value: companyCount ?? 0 },
  ];

  const countByCategory = new Map<string, number>();
  for (const row of activeJobCategories ?? []) {
    if (!row.category_id) continue;
    countByCategory.set(row.category_id, (countByCategory.get(row.category_id) ?? 0) + 1);
  }
  const categoryBreakdown = ((categories as JobCategory[] | null) ?? [])
    .map((c) => ({ id: c.id, name: c.name, count: countByCategory.get(c.id) ?? 0 }))
    .filter((c) => c.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  const learnPosts: LearnPost[] = (guides ?? []).map((g) => {
    const wordCount = (g.content ?? "").trim().split(/\s+/).filter(Boolean).length;
    return {
      slug: g.slug,
      title: g.title,
      category: g.category,
      readMinutes: Math.max(1, Math.round(wordCount / 200)),
    };
  });

  const statsBarData = [
    { label: "remote jobs live", value: jobCount ?? 0 },
    { label: "new remote jobs today", value: postedTodayCount ?? 0 },
    { label: "companies hiring", value: companyCount ?? 0 },
    { label: "jobs with a published salary", value: salaryJobCount ?? 0 },
  ];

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

  const topPayingJobs: TopPayingJob[] = ((salaryJobs ?? []) as SalaryJobRow[])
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
    .sort((a, b) => b.salaryValue - a.salaryValue)
    .slice(0, 12);

  const topPayingMinThreshold =
    topPayingJobs.length > 0 ? topPayingJobs[Math.min(5, topPayingJobs.length - 1)].salaryValue : 0;

  return (
    <div>
      <section className="relative overflow-hidden bg-accent px-4 py-16 text-white sm:py-20 lg:py-24">
        <div
          aria-hidden
          className="animate-blob pointer-events-none absolute -top-24 left-1/2 h-72 w-[36rem] -translate-x-1/2 rounded-full bg-white/10 blur-3xl"
        />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1fr_380px]">
          <div className="text-center lg:text-left">
            <span className="animate-fade-in-up inline-block rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/80">
              AI job search copilot · remote jobs only
            </span>
            <h1
              style={{ animationDelay: "80ms" }}
              className="animate-fade-in-up mt-5 text-4xl leading-[1.05] font-extrabold tracking-tight text-balance sm:text-5xl lg:text-6xl"
            >
              Land a remote job you can actually take
            </h1>
            <p
              style={{ animationDelay: "160ms" }}
              className="animate-fade-in-up mx-auto mt-5 max-w-xl text-base text-white/75 lg:mx-0"
            >
              Score your CV, see checked remote jobs open to your country, tailor every
              application in seconds and practise for the interview, all in one place.
            </p>
            <div
              style={{ animationDelay: "240ms" }}
              className="animate-fade-in-up mx-auto mt-8 flex max-w-lg flex-col gap-2 sm:flex-row lg:mx-0"
            >
              <button
                type="button"
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-foreground shadow-sm transition-colors hover:bg-white/90"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
                  <circle cx="12" cy="12" r="9" />
                </svg>
                Continue with Google
              </button>
              <Link
                href="/signup"
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-accent-hover px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:brightness-110"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
                  <path d="M4 5h16v14H4zM4 6l8 7 8-7" />
                </svg>
                Continue with email
              </Link>
            </div>
            <p
              style={{ animationDelay: "280ms" }}
              className="animate-fade-in-up mx-auto mt-4 max-w-md text-xs text-white/50 lg:mx-0"
            >
              Free to start. No credit card. By continuing you agree to our{" "}
              <Link href="/terms" className="underline underline-offset-2 hover:text-white">
                Terms
              </Link>{" "}
              and{" "}
              <Link href="/privacy" className="underline underline-offset-2 hover:text-white">
                Privacy policy
              </Link>
              .
            </p>
            <div
              style={{ animationDelay: "320ms" }}
              className="animate-fade-in-up mt-8 flex flex-wrap items-center justify-center gap-x-10 gap-y-3 border-t border-white/10 pt-6 lg:justify-start"
            >
              {stats.map((s) => (
                <div key={s.label} className="text-center lg:text-left">
                  <p className="text-3xl font-extrabold">{s.value.toLocaleString()}</p>
                  <p className="text-xs text-white/60">{s.label}</p>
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
              Preview — CV scoring &amp; apply queue coming soon
            </span>
            <div className="relative flex flex-col gap-3">
              <CvScoreCard
                score={78}
                pointsAvailable={14}
                improvements={[
                  { label: "Weak verbs", delta: 6 },
                  { label: "Add results", delta: 5 },
                  { label: "Keywords", delta: 3 },
                ]}
              />
              <JobMatchCard
                initials="FW"
                title="Product Designer"
                company="Fernway"
                salary="€70k – €85k"
                matchPercent={94}
                eligibilityLabel="Open to you in Portugal"
              />
              <ApplyQueueCard
                items={[
                  { label: "Orbitpay · Frontend", status: "Ready" },
                  { label: "Fernway · Designer", status: "Ready" },
                  { label: "Kelpie · Analyst", status: "Tailoring…" },
                ]}
                reviewCount={3}
              />
            </div>
          </div>
        </div>
      </section>

      <TrustStrip />

      {topPayingJobs.length > 0 && (
        <TopPayingBoard
          jobs={topPayingJobs}
          minThreshold={topPayingMinThreshold}
          totalWithSalary={salaryJobCount ?? 0}
        />
      )}

      <CopilotWalkthrough />

      <FeatureGrid />
      <StatsBar stats={statsBarData} />
      <CategoryBreakdown categories={categoryBreakdown} totalJobs={jobCount ?? 0} />
      <LearnAndGrow posts={learnPosts} />

      <div className="mx-auto max-w-5xl px-4 py-12">
        <AdSlot slot="home-top" />
      </div>

      <HowItWorks />
      <ComparisonTable />
      <Testimonials />
      <FreeToolsSection />
      <HiringCta />
      <FAQSection />
      <FinalCta jobCount={jobCount ?? 0} />
    </div>
  );
}
