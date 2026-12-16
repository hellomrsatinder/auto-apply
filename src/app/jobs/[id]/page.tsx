import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import AdSlot from "@/components/AdSlot";
import JobDescription from "@/components/JobDescription";
import JobShareCard from "@/components/JobShareCard";
import JobMatchCard from "@/components/JobMatchCard";
import JobAlertsBanner from "@/components/JobAlertsBanner";
import JobContentTabs from "@/components/JobContentTabs";
import { applyToJob } from "./actions";
import { avatarColor, initials } from "@/lib/avatar";
import { formatRelativeTime } from "@/lib/salary";
import { isWorldwideRegion, isLikelyEligible } from "@/lib/eligibility";
import { slugify } from "@/lib/blogContent";
import type { Job } from "@/lib/types";
import type { JobSkillsJoin } from "@/lib/matching";
import { detectEmploymentType, detectSeniorityLevel } from "@/lib/jobFacts";
import { describeApplyDestination } from "@/lib/applyDestination";

const SUPPORT_EMAIL = "info@remotejobfeed.com";

const EMPLOYMENT_TYPE_LABEL: Record<NonNullable<Job["employment_type"]>, string> = {
  full_time: "Full-time",
  part_time: "Part-time",
  contract: "Contract",
  internship: "Internship",
};

const SENIORITY_LABEL: Record<NonNullable<Job["seniority_level"]>, string> = {
  junior: "Junior",
  mid: "Mid-level",
  senior: "Senior",
  lead: "Lead",
  staff: "Staff",
  principal: "Principal",
};

type JobWithCompany = Job & {
  job_categories: { id: string; name: string } | { id: string; name: string }[] | null;
  job_skills: JobSkillsJoin | null;
  companies: {
    industry: string | null;
    team_size: string | null;
    country: string | null;
    website: string | null;
    career_page_url: string | null;
    verification_status: string;
  } | null;
};

async function getJob(id: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("jobs")
    .select(
      "*, job_categories(id,name), job_skills(skill_id, skills(name)), companies(industry, team_size, country, website, career_page_url, verification_status)",
    )
    .eq("id", id)
    .eq("status", "active")
    .maybeSingle();
  return data as unknown as JobWithCompany | null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const job = await getJob(id);
  if (!job) return { title: "Job not found" };
  return {
    title: `${job.title} at ${job.company_name}`,
    description: job.description.slice(0, 160),
  };
}

export default async function JobDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const job = await getJob(id);
  if (!job) notFound();

  const supabase = await createClient();

  // Fire-and-check, not fire-and-forget: Vercel can tear the function down
  // the moment the response is ready, so this has to be awaited here (in
  // the page itself, not inside getJob - generateMetadata calls getJob too,
  // and would double-count every view otherwise).
  const hdrs = await headers();
  // x-forwarded-for can carry a client,proxy,proxy chain - the first entry
  // is the actual visitor. x-vercel-ip-country is set by Vercel's edge
  // network and is absent outside Vercel (e.g. local dev), left null there.
  const viewerIp = hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() || null;
  const viewerCountry = hdrs.get("x-vercel-ip-country") || null;
  // Most views are anonymous/signed-out - only attach a seeker id when
  // there's a session, so Search analytics' funnel can tell "a seeker
  // looked at this" from plain traffic.
  const viewerSupabase = await createClient();
  const { data: viewerData } = await viewerSupabase.auth.getUser();
  const admin = createAdminClient();

  const category = Array.isArray(job.job_categories) ? job.job_categories[0] : job.job_categories;

  const [, , { data: similarJobs }, { count: openJobsCount }, { data: companyActiveJobs }, { data: categoryCounts }, { data: recruiterContact }] = await Promise.all([
    admin.rpc("increment_job_view_count", { job_id: job.id }),
    admin
      .from("job_views")
      .insert({ job_id: job.id, ip: viewerIp, country: viewerCountry, job_seeker_id: viewerData?.user?.id ?? null }),
    category
      ? supabase
          .from("jobs")
          .select("id, title, company_name, salary_range, location_type, region_restriction, posted_at")
          .eq("status", "active")
          .eq("category_id", category.id)
          .neq("id", job.id)
          .order("posted_at", { ascending: false })
          .limit(5)
      : Promise.resolve({ data: [] as never[] }),
    job.company_id
      ? supabase
          .from("jobs")
          .select("*", { count: "exact", head: true })
          .eq("status", "active")
          .eq("company_id", job.company_id)
      : Promise.resolve({ count: null }),
    job.company_id
      ? supabase.from("jobs").select("region_restriction").eq("status", "active").eq("company_id", job.company_id)
      : Promise.resolve({ data: [] as { region_restriction: string | null }[] }),
    supabase.from("job_categories").select("id, name").order("name"),
    // recruiter_contacts has RLS enabled with no select policy, so this has
    // to go through the admin client - but scoped to this job's own
    // company_id (derived server-side above), never client input.
    job.company_id
      ? admin
          .from("recruiter_contacts")
          .select("email")
          .eq("company_id", job.company_id)
          .not("email", "is", null)
          .limit(1)
          .maybeSingle()
      : Promise.resolve({ data: null as { email: string | null } | null }),
  ]);

  const categoryCountEntries = await Promise.all(
    (categoryCounts ?? []).map(async (c) => {
      const { count } = await supabase
        .from("jobs")
        .select("id", { count: "exact", head: true })
        .eq("status", "active")
        .eq("category_id", c.id);
      return { ...c, count: count ?? 0 };
    }),
  );

  const { data: allActiveRegions } = await supabase.from("jobs").select("region_restriction").eq("status", "active");
  const countryCountEntries = ["United States", "India", "Brazil", "Philippines"].map((country) => ({
    country,
    count: (allActiveRegions ?? []).filter((j) => isLikelyEligible(j.region_restriction, country)).length,
  }));

  const companyWebsite = job.companies?.website ?? null;
  const careerPageUrl = job.companies?.career_page_url ?? null;
  const contactEmail = recruiterContact?.email ?? null;
  const companyVerified = job.companies?.verification_status === "verified";
  // employment_type/seniority_level columns aren't live in the database yet
  // (the migration adding them hasn't been applied) - derive the same
  // signal live from this job's own real title/description as a stand-in,
  // using the identical detection the scraper will persist once that
  // migration lands, so this is never touched once the real column exists.
  const employmentType = job.employment_type ?? detectEmploymentType(`${job.title} ${job.description}`);
  const seniorityLevel = job.seniority_level ?? detectSeniorityLevel(job.title);
  const hiresLabel = (() => {
    const regions = (companyActiveJobs ?? []).map((j) => j.region_restriction);
    if (regions.length === 0) return null;
    if (regions.every(isWorldwideRegion)) return "Anywhere";
    const distinct = [...new Set(regions.filter((r) => !isWorldwideRegion(r)))];
    return distinct.length <= 2 ? distinct.join(", ") : "Multiple regions";
  })();

  const jsonLd = {
    "@context": "https://schema.org/",
    "@type": "JobPosting",
    title: job.title,
    description: job.description,
    datePosted: job.posted_at,
    ...(job.expires_at ? { validThrough: job.expires_at } : {}),
    employmentType: "FULL_TIME",
    hiringOrganization: {
      "@type": "Organization",
      name: job.company_name,
      ...(companyWebsite ? { sameAs: companyWebsite } : {}),
    },
    jobLocationType: "TELECOMMUTE",
    applicantLocationRequirements: {
      "@type": "Country",
      name: job.region_restriction || "Worldwide",
    },
  };

  const applyDestination = describeApplyDestination(job.apply_url || job.external_url, job.company_name);

  const companyInitials = job.company_name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <nav className="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-foreground/50">
        <Link href="/" className="hover:text-accent">
          Home
        </Link>
        <span>›</span>
        <Link href="/jobs" className="hover:text-accent">
          Remote jobs
        </Link>
        {category && (
          <>
            <span>›</span>
            <Link href={`/jobs?category=${category.id}`} className="hover:text-accent">
              {category.name}
            </Link>
          </>
        )}
        <span>›</span>
        <span className="text-foreground/70">{job.title}</span>
      </nav>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px] lg:grid-rows-[auto_auto_1fr]">
        <div className="lg:col-start-1 lg:col-span-2 lg:row-start-1">
          <div className="animate-fade-in-up rounded-2xl border border-black/[0.06] bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-4">
                <span
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-base font-semibold text-white ${avatarColor(job.company_name)}`}
                >
                  {companyInitials}
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-full bg-success-bg px-2.5 py-1 font-medium text-success-foreground">
                      Posted {formatRelativeTime(job.posted_at)}
                    </span>
                    {job.applicant_count != null && (
                      <span className="rounded-full bg-warning-bg px-2.5 py-1 font-medium text-warning-foreground">
                        {job.applicant_count} applied
                      </span>
                    )}
                    {companyVerified && (
                      <span className="rounded-full bg-accent-soft px-2.5 py-1 font-medium text-accent">
                        ✓ Verified employer
                      </span>
                    )}
                  </div>
                  <h1 className="mt-2 text-xl font-semibold tracking-tight sm:text-2xl">{job.title}</h1>
                  <p className="mt-0.5 text-sm text-foreground/60">
                    {job.company_name}
                    {job.companies?.industry ? ` · ${job.companies.industry}` : ""}
                  </p>
                </div>
              </div>
              <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:shrink-0 sm:justify-end">
                <button
                  type="button"
                  aria-label="Save job (coming soon)"
                  title="Save job — coming soon"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-black/10 text-foreground/50 transition-colors hover:bg-black/5"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M6 3h12v18l-6-4-6 4z" />
                  </svg>
                </button>
                <a
                  href="#share"
                  aria-label="Share this job"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-black/10 text-foreground/50 transition-colors hover:bg-black/5"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" />
                    <path d="M8.6 10.5l6.8-3.9M8.6 13.5l6.8 3.9" />
                  </svg>
                </a>
                {viewerData?.user ? (
                  <>
                    {contactEmail ? (
                      <a
                        href={`mailto:${contactEmail}?subject=${encodeURIComponent(`Application: ${job.title}`)}`}
                        className="inline-flex items-center gap-1.5 rounded-full border border-accent px-4 py-2.5 text-sm font-medium text-accent transition-colors hover:bg-accent-soft"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="3" y="5" width="18" height="14" rx="2" />
                          <path d="M3 7l9 6 9-6" />
                        </svg>
                        Apply by email
                      </a>
                    ) : (
                      <button
                        type="button"
                        disabled
                        title="No employer email on file for this job yet"
                        className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-full border border-black/10 px-4 py-2.5 text-sm font-medium text-foreground/30"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="3" y="5" width="18" height="14" rx="2" />
                          <path d="M3 7l9 6 9-6" />
                        </svg>
                        Apply by email
                      </button>
                    )}
                    {job.apply_method === "platform_form" ? (
                      <form action={applyToJob.bind(null, job.id)}>
                        <button
                          type="submit"
                          className="inline-flex items-center gap-1.5 rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:-translate-y-0.5 hover:bg-accent-hover hover:shadow-md"
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M13 2 3 14h7l-1 8 11-14h-8z" />
                          </svg>
                          Apply now
                        </button>
                      </form>
                    ) : (
                      <>
                        {job.apply_method === "external_link" && applyDestination && (
                          <a
                            href={job.apply_url || job.external_url}
                            target="_blank"
                            rel="noopener noreferrer nofollow"
                            className="inline-flex items-center gap-1.5 rounded-full border border-accent px-4 py-2.5 text-sm font-medium text-accent transition-colors hover:bg-accent-soft"
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M14 3h7v7" />
                              <path d="M10 14 21 3" />
                              <path d="M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5" />
                            </svg>
                            {applyDestination.label}
                          </a>
                        )}
                        <form action={applyToJob.bind(null, job.id)}>
                          <button
                            type="submit"
                            className="inline-flex items-center gap-1.5 rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:-translate-y-0.5 hover:bg-accent-hover hover:shadow-md"
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M5 13l4 4L19 7" />
                            </svg>
                            Mark as applied
                          </button>
                        </form>
                      </>
                    )}
                  </>
                ) : (
                  <Link
                    href="/signup"
                    className="inline-flex items-center gap-1.5 rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:-translate-y-0.5 hover:bg-accent-hover hover:shadow-md"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M13 2 3 14h7l-1 8 11-14h-8z" />
                    </svg>
                    Apply now
                  </Link>
                )}
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {job.salary_range && (
                <div className="rounded-xl bg-background px-3 py-2.5">
                  <p className="text-xs text-foreground/40">Salary</p>
                  <p className="mt-0.5 text-sm font-semibold text-success-foreground">{job.salary_range}</p>
                </div>
              )}
              <div className="rounded-xl bg-background px-3 py-2.5">
                <p className="text-xs text-foreground/40">Where you can work</p>
                <p className="mt-0.5 text-sm font-semibold capitalize">
                  {job.region_restriction || `${job.location_type} · Worldwide`}
                </p>
              </div>
              {employmentType && (
                <div className="rounded-xl bg-background px-3 py-2.5">
                  <p className="text-xs text-foreground/40">Job type</p>
                  <p className="mt-0.5 text-sm font-semibold">{EMPLOYMENT_TYPE_LABEL[employmentType]}</p>
                </div>
              )}
              {seniorityLevel && (
                <div className="rounded-xl bg-background px-3 py-2.5">
                  <p className="text-xs text-foreground/40">Level</p>
                  <p className="mt-0.5 text-sm font-semibold">{SENIORITY_LABEL[seniorityLevel]}</p>
                </div>
              )}
              {job.expires_at && (
                <div className="rounded-xl bg-background px-3 py-2.5">
                  <p className="text-xs text-foreground/40">Apply by</p>
                  <p className="mt-0.5 text-sm font-semibold">
                    {new Date(job.expires_at).toLocaleDateString()}
                  </p>
                </div>
              )}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-accent-soft px-4 py-3">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-accent">
                  <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 3h8l3 3v11a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM13 3v3h3" />
                  </svg>
                </span>
                <div>
                  <p className="text-sm font-semibold text-foreground">Generate a CV for this job</p>
                  <p className="text-xs text-foreground/60">
                    Rewrites your uploaded CV around this job&apos;s keywords. You review every line before using it.
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-3">
                <Link
                  href={`/dashboard/cv/tailor/${job.id}`}
                  className="rounded-full bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground transition-colors hover:bg-accent-hover"
                >
                  Generate my CV
                </Link>
                {viewerData?.user && applyDestination && (
                  <a
                    href={job.external_url}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="text-sm font-medium text-accent underline underline-offset-2 hover:no-underline"
                  >
                    {applyDestination.label} ↗
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        {job.summary && (
          <div className="animate-fade-in-up rounded-2xl bg-background p-5 lg:col-start-1 lg:row-start-2">
            <h2 className="text-sm font-semibold">The role in 30 seconds</h2>
            <p className="mt-2 text-sm whitespace-pre-line text-foreground/70">{job.summary}</p>
          </div>
        )}

        <aside className="flex flex-col gap-4 lg:col-start-2 lg:row-start-2 lg:row-span-2">
          <JobMatchCard jobId={job.id} jobSkillsJoin={job.job_skills ?? []} />

          <div id="share" className="scroll-mt-20">
            <JobShareCard title={`${job.title} at ${job.company_name}`} />
          </div>

          <AdSlot slot="job-detail-sidebar" />

          <div className="animate-fade-in-up rounded-2xl bg-sidebar p-5 text-white">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Apply faster</h2>
              <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold uppercase">
                Preview
              </span>
            </div>
            <p className="mt-1.5 text-xs text-sidebar-foreground">
              Not live yet — the idea is a browser extension that fills in {job.company_name}&apos;s
              application form from your profile.
            </p>
          </div>
        </aside>

        <div className="lg:col-start-1 lg:row-start-3">
          <JobContentTabs
            overview={
              <>
                <AdSlot slot="job-detail-top" />

                <article className="prose prose-sm mt-6 max-w-none">
                  <JobDescription text={job.description} />
                </article>
              </>
            }
            company={
              <div className="animate-fade-in-up rounded-2xl bg-background p-5">
                <div className="flex flex-wrap items-center gap-3">
                  <span
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-base font-semibold text-white ${avatarColor(job.company_name)}`}
                  >
                    {companyInitials}
                  </span>
                  <div>
                    <p className="font-semibold text-foreground">{job.company_name}</p>
                    <p className="text-sm text-foreground/60">
                      {[job.companies?.industry, job.companies?.team_size && `${job.companies.team_size} people`]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>
                  {companyVerified && (
                    <span className="rounded-full bg-accent-soft px-2.5 py-1 text-xs font-medium text-accent">
                      ✓ Verified employer
                    </span>
                  )}
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {job.companies?.country && (
                    <div className="rounded-xl bg-white px-3 py-2.5">
                      <p className="text-xs text-foreground/40">Based in</p>
                      <p className="mt-0.5 text-sm font-semibold">{job.companies.country}</p>
                    </div>
                  )}
                  {hiresLabel && (
                    <div className="rounded-xl bg-white px-3 py-2.5">
                      <p className="text-xs text-foreground/40">Hiring from</p>
                      <p className="mt-0.5 text-sm font-semibold">{hiresLabel}</p>
                    </div>
                  )}
                  {openJobsCount != null && (
                    <div className="rounded-xl bg-white px-3 py-2.5">
                      <p className="text-xs text-foreground/40">Open jobs</p>
                      <p className="mt-0.5 text-sm font-semibold">{openJobsCount}</p>
                    </div>
                  )}
                </div>

                {(companyWebsite || careerPageUrl || contactEmail) && (
                  <div className="mt-4 flex flex-wrap gap-3 text-sm">
                    {companyWebsite && (
                      <a href={companyWebsite} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">
                        Website ↗
                      </a>
                    )}
                    {careerPageUrl && (
                      <a href={careerPageUrl} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">
                        Career page ↗
                      </a>
                    )}
                    {contactEmail && (
                      <a href={`mailto:${contactEmail}`} className="text-accent hover:underline">
                        {contactEmail}
                      </a>
                    )}
                  </div>
                )}

                {job.company_id && (
                  <Link
                    href={`/companies?q=${encodeURIComponent(job.company_name)}`}
                    className="mt-4 inline-block text-sm font-medium text-accent hover:underline"
                  >
                    See all jobs at {job.company_name} →
                  </Link>
                )}
              </div>
            }
          />

          <p className="mt-6 border-t border-black/[0.06] pt-4 text-xs text-foreground/40">
            {job.source_id ? "Sourced from a partner job feed" : `Posted directly by ${job.company_name}`} · first
            seen {new Date(job.posted_at).toLocaleDateString()} ·{" "}
            <Link href="/trust-safety#before-live" className="text-accent hover:underline">
              How we check jobs
            </Link>{" "}
            ·{" "}
            <a
              href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(`Reporting job: ${job.title}`)}`}
              className="text-danger-foreground hover:underline"
            >
              Report this job
            </a>
          </p>
        </div>
      </div>

      {(similarJobs ?? []).length > 0 && (
        <div className="mt-12">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold tracking-tight">Similar remote jobs</h2>
            {category && (
              <Link href={`/jobs?category=${category.id}`} className="text-sm font-medium text-accent hover:underline">
                See all{" "}
                {categoryCountEntries.find((c) => c.id === category.id)?.count ?? ""} jobs in{" "}
                {category.name} →
              </Link>
            )}
          </div>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {similarJobs?.map((j) => (
              <Link
                key={j.id}
                href={`/jobs/${j.id}`}
                className="animate-fade-in-up rounded-xl border border-black/[0.06] bg-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:border-accent/30 hover:shadow-md"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white ${avatarColor(j.company_name)}`}
                  >
                    {initials(j.company_name)}
                  </span>
                  <span className="text-xs text-foreground/40">{formatRelativeTime(j.posted_at)}</span>
                </div>
                <p className="mt-2.5 font-medium text-foreground">{j.title}</p>
                <p className="mt-0.5 text-sm text-foreground/60">{j.company_name}</p>
                {j.salary_range && <p className="mt-1.5 text-sm font-medium text-foreground/80">{j.salary_range}</p>}
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="mt-10 rounded-2xl border border-black/[0.06] bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold tracking-tight">Browse more jobs</h2>
        <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold tracking-wide text-foreground/40 uppercase">By role</p>
            <ul className="mt-2 flex flex-col gap-1.5 text-sm">
              {categoryCountEntries.map((c) => (
                <li key={c.id} className="flex items-center justify-between">
                  <Link href={`/jobs/category/${slugify(c.name)}`} className="text-accent hover:underline">
                    {c.name} jobs
                  </Link>
                  <span className="text-foreground/50">{c.count}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-xs font-semibold tracking-wide text-foreground/40 uppercase">By where you live</p>
            <ul className="mt-2 flex flex-col gap-1.5 text-sm">
              {countryCountEntries.map((c) => (
                <li key={c.country} className="flex items-center justify-between">
                  <Link href={`/jobs?country=${encodeURIComponent(c.country)}`} className="text-accent hover:underline">
                    Remote jobs open to {c.country}
                  </Link>
                  <span className="text-foreground/50">{c.count}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="mt-10">
        <JobAlertsBanner />
      </div>
    </div>
  );
}
