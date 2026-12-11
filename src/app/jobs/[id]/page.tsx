import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import AdSlot from "@/components/AdSlot";
import JobDescription from "@/components/JobDescription";
import { applyToJob } from "./actions";
import type { Job } from "@/lib/types";

type JobWithCompany = Job & {
  companies: {
    website: string | null;
    career_page_url: string | null;
    recruiter_contacts: { email: string | null }[] | null;
  } | null;
};

async function getJob(id: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("jobs")
    .select("*, companies(website, career_page_url, recruiter_contacts(email))")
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
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ applied?: string }>;
}) {
  const { id } = await params;
  const { applied } = await searchParams;
  const job = await getJob(id);
  if (!job) notFound();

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
  await Promise.all([
    admin.rpc("increment_job_view_count", { job_id: job.id }),
    admin.from("job_views").insert({ job_id: job.id, ip: viewerIp, country: viewerCountry, job_seeker_id: viewerData?.user?.id ?? null }),
  ]);

  const companyWebsite = job.companies?.website ?? null;
  const careerPageUrl = job.companies?.career_page_url ?? null;
  const contactEmail = job.companies?.recruiter_contacts?.find((c) => c.email)?.email ?? null;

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

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {applied && (
        <div className="animate-fade-in-up mb-6 rounded-md border border-green-600/15 bg-green-600/5 px-4 py-3 text-sm text-green-700">
          Application submitted.
        </div>
      )}

      <div className="animate-fade-in-up flex items-start gap-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-accent-soft text-base font-semibold text-accent">
          {job.company_name
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 2)
            .map((w) => w[0]?.toUpperCase())
            .join("")}
        </span>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{job.title}</h1>
          <p className="mt-1 text-foreground/60">
            {job.company_name} &middot;{" "}
            <span className="capitalize">{job.location_type}</span>
            {job.region_restriction ? ` (${job.region_restriction})` : ""}
          </p>
          {job.salary_range && (
            <p className="mt-1 font-medium text-foreground/80">{job.salary_range}</p>
          )}
          {/* job.view_count was read before the increment above, so +1 reflects this view */}
          <p className="mt-1 text-xs text-foreground/40">
            {job.view_count + 1} view{job.view_count === 0 ? "" : "s"}
          </p>
        </div>
      </div>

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

      <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-black/[0.06] pt-6">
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
  );
}
