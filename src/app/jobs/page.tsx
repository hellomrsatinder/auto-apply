import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import JobFilters from "@/components/JobFilters";
import JobCard from "@/components/JobCard";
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
  searchParams: Promise<{ q?: string; category?: string; skill?: string }>;
}) {
  const params = await searchParams;
  const supabase = await createClient();

  const [{ data: categories }, { data: skills }] = await Promise.all([
    supabase.from("job_categories").select("id,name,parent_id").order("name"),
    supabase.from("skills").select("id,name,category_id").order("name"),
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
    .select("*")
    .eq("status", "active")
    .order("posted_at", { ascending: false })
    .limit(50);

  if (params.category) query = query.eq("category_id", params.category);
  if (jobIdFilter) query = query.in("id", jobIdFilter);
  if (params.q) {
    query = query.or(`title.ilike.%${params.q}%,company_name.ilike.%${params.q}%`);
  }

  const { data: jobs } = await query;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="mb-6 text-2xl font-semibold tracking-tight">Browse remote jobs</h1>
      <JobFilters
        categories={(categories ?? []) as JobCategory[]}
        skills={(skills ?? []) as Skill[]}
        selected={params}
      />
      <div className="mt-6">
        <AdSlot slot="jobs-listing-top" />
      </div>
      <div className="mt-6 grid grid-cols-1 gap-4">
        {(jobs ?? []).length === 0 && (
          <p className="text-sm text-foreground/60">
            No jobs match those filters yet. Try clearing a filter.
          </p>
        )}
        {(jobs as Job[] | null)?.map((job, i) => (
          <JobCard key={job.id} job={job} index={i} />
        ))}
      </div>
    </div>
  );
}
