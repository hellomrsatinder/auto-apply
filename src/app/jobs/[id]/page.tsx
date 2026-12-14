import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import AdSlot from "@/components/AdSlot";
import JobDescription from "@/components/JobDescription";
import JobShareCard from "@/components/JobShareCard";
import JobCvPreviewCard from "@/components/JobCvPreviewCard";
import { applyToJob } from "./actions";
import { avatarColor, initials } from "@/lib/avatar";
import { formatRelativeTime } from "@/lib/salary";
import type { Job } from "@/lib/types";

const SUPPORT_EMAIL = "help@remotelyjobs.example";

type JobWithCompany = Job & {
  job_categories: { id: string; name: string } | { id: string; name: string }[] | null;
  job_skills: ({ skills: { name: string } | { name: string }[] | null } | null)[] | null;
  companies: {
    industry: string | null;
    team_size: string | null;
    country: string | null;
    website: string | null;
    career_page_url: string | null;
    verification_status: string;
    recruiter_contacts: { email: string | null }[] | null;
  } | null;
};

async function getJob(id: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("jobs")
    .select(
      "*, job_categories(id,name), job_skills(skills(name)), companies(industry, team_size, country, website, career_page_url, verification_status, recruiter_contacts(email))",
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
  const skillNames = (job.job_skills ?? [])
    .map((js) => {
      if (!js?.skills) return null;
      return Array.isArray(js.skills) ? (js.skills[0]?.name ?? null) : js.skills.name;
    })
    .filter((n): n is string => !!n);

  const [, , { data: similarJobs }, { count: openJobsCount }] = await Promise.all([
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
  ]);

  const companyWebsite = job.companies?.website ?? null;
  const careerPageUrl = job.companies?.career_page_url ?? null;
  const contactEmail = job.companies?.recruiter_contacts?.find((c) => c.email)?.email ?? null;
  const companyVerified = job.companies?.verification_status === "verified";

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

  const companyInitials = job.company_name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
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

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
        <div>
          <div className="animate-fade-in-up rounded-2xl border border-black/[0.06] bg-white p-6 shadow-sm">
            <div className="flex items-start justify-between gap-3">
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
              <div className="hidden shrink-0 items-center gap-2 sm:flex">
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
              {job.expires_at && (
                <div className="rounded-xl bg-background px-3 py-2.5">
                  <p className="text-xs text-foreground/40">Apply by</p>
                  <p className="mt-0.5 text-sm font-semibold">
                    {new Date(job.expires_at).toLocaleDateString()}
                  </p>
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-black/[0.06] pt-6">
              {job.apply_method === "platform_form" ? (
                <form action={applyToJob.bind(null, job.id)}>
                  <button
                    type="submit"
                    className="rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:-translate-y-0.5 hover:bg-accent-hover hover:shadow-md"
                  >
                    Quick apply
                  </button>
                </form>
              ) : (
                <>
                  <a
                    href={job.apply_url || job.external_url}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:-translate-y-0.5 hover:bg-accent-hover hover:shadow-md"
                  >
                    Quick apply on {job.apply_method === "email" ? "employer email" : "company site"}
                  </a>
                  <form action={applyToJob.bind(null, job.id)}>
                    <button
                      type="submit"
                      className="rounded-full border border-black/10 px-5 py-2.5 text-sm transition-colors hover:bg-black/[0.03]"
                    >
                      Mark as applied
                    </button>
                  </form>
                </>
              )}
              <a
                href={job.external_url}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="text-sm font-medium text-foreground/60 underline underline-offset-2 hover:text-foreground"
              >
                View original posting ↗
              </a>
            </div>
          </div>

          {job.summary && (
            <div className="animate-fade-in-up mt-6 rounded-2xl bg-background p-5">
              <h2 className="text-sm font-semibold">The role in 30 seconds</h2>
              <p className="mt-2 text-sm whitespace-pre-line text-foreground/70">{job.summary}</p>
            </div>
          )}

          <div className="mt-6">
            <AdSlot slot="job-detail-top" />
          </div>

          <article className="prose prose-sm mt-6 max-w-none">
            <JobDescription text={job.description} />
          </article>

          {(companyWebsite || careerPageUrl || contactEmail) && (
            <div className="mt-6 flex flex-wrap gap-3 rounded-lg border border-black/[0.06] bg-surface px-4 py-3 text-sm">
              <span className="font-medium text-foreground/70">About {job.company_name}:</span>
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

          <p className="mt-6 border-t border-black/[0.06] pt-4 text-xs text-foreground/40">
            {job.source_id ? "Sourced from a partner job feed" : `Posted directly by ${job.company_name}`} · first
            seen {new Date(job.posted_at).toLocaleDateString()} ·{" "}
            <Link href="/#faq" className="text-accent hover:underline">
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

        <aside className="flex flex-col gap-4">
          <JobCvPreviewCard jobId={job.id} skills={skillNames} />

          <div id="share" className="scroll-mt-20">
            <JobShareCard title={`${job.title} at ${job.company_name}`} />
          </div>

          {job.company_id && (
            <div className="animate-fade-in-up rounded-2xl border border-black/[0.06] bg-white p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white ${avatarColor(job.company_name)}`}
                >
                  {companyInitials}
                </span>
                <div>
                  <p className="font-medium text-foreground">{job.company_name}</p>
                  <p className="text-xs text-foreground/50">
                    {[job.companies?.industry, job.companies?.team_size && `${job.companies.team_size} people`]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
              </div>
              <div className="mt-3 flex flex-col gap-1.5 text-sm">
                {job.companies?.country && (
                  <div className="flex justify-between">
                    <span className="text-foreground/50">Based in</span>
                    <span className="font-medium">{job.companies.country}</span>
                  </div>
                )}
                {openJobsCount != null && (
                  <div className="flex justify-between">
                    <span className="text-foreground/50">Open jobs</span>
                    <span className="font-medium">{openJobsCount}</span>
                  </div>
                )}
              </div>
            </div>
          )}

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
      </div>

      {(similarJobs ?? []).length > 0 && (
        <div className="mt-12">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold tracking-tight">Similar remote jobs</h2>
            {category && (
              <Link href={`/jobs?category=${category.id}`} className="text-sm font-medium text-accent hover:underline">
                See all in {category.name} →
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
    </div>
  );
}
