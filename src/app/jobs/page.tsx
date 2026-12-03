import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import JobFilters from "@/components/JobFilters";
import JobCard, { type JobCardJob } from "@/components/JobCard";
import AdSlot from "@/components/AdSlot";
import type { Job, JobCategory, Skill } from "@/lib/types";

export const metadata: Metadata = {
  title: "Browse remote jobs",
  description: "Filter remote jobs by skill, category or keyword.",
};

export const revalidate = 60;

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; skill?: string; type?: string; posted?: string }>;
}) {
  const params = await searchParams;
  const supabase = await createClient();

  const [{ data: categories }, { data: skills }, { data: guides }] = await Promise.all([
    supabase.from("job_categories").select("id,name,parent_id").order("name"),
    supabase.from("skills").select("id,name,category_id").order("name"),
    supabase
      .from("blog_posts")
      .select("title, slug")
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
    .limit(50);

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

  const jobCards: JobCardJob[] = ((jobs ?? []) as unknown as JoinedJob[]).map((j) => {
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

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="mb-1 text-2xl font-semibold tracking-tight">Browse remote jobs</h1>
      <p className="mb-6 text-sm text-foreground/60">
        {jobCards.length} remote job{jobCards.length === 1 ? "" : "s"} matching your filters
      </p>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[260px_1fr_280px]">
        <aside className="order-1">
          <JobFilters categories={(categories ?? []) as JobCategory[]} skills={(skills ?? []) as Skill[]} selected={params} />
        </aside>

        <div className="order-3 lg:order-2">
          <AdSlot slot="jobs-listing-top" />
          <div className="mt-6 grid grid-cols-1 gap-4">
            {jobCards.length === 0 && (
              <p className="text-sm text-foreground/60">
                No jobs match those filters yet. Try clearing a filter.
              </p>
            )}
            {jobCards.map((job, i) => (
              <JobCard key={job.id} job={job} index={i} />
            ))}
          </div>
        </div>

        <aside className="order-2 flex flex-col gap-4 lg:order-3">
          {(guides ?? []).length > 0 && (
            <div className="animate-fade-in-up rounded-xl border border-black/[0.06] bg-white p-5 shadow-sm">
              <h2 className="text-sm font-semibold">Career guides</h2>
              <div className="mt-3 flex flex-col gap-3">
                {guides?.map((g) => (
                  <Link
                    key={g.slug}
                    href={`/blog/${g.slug}`}
                    className="text-sm font-medium text-foreground transition-colors hover:text-accent"
                  >
                    {g.title}
                  </Link>
                ))}
              </div>
              <Link href="/blog" className="mt-3 inline-block text-sm font-medium text-accent hover:underline">
                All guides →
              </Link>
            </div>
          )}

          <div className="animate-fade-in-up rounded-xl bg-accent-soft p-5">
            <h2 className="text-sm font-semibold text-accent">Hiring remotely?</h2>
            <p className="mt-1 text-sm text-foreground/70">
              Post your open role and reach job seekers who only want remote work.
            </p>
            <Link
              href="/signup"
              className="mt-3 inline-block rounded-md bg-accent px-3.5 py-2 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover"
            >
              Post a job
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
