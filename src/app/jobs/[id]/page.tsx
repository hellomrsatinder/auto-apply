import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AdSlot from "@/components/AdSlot";
import { applyToJob } from "./actions";
import type { Job } from "@/lib/types";

async function getJob(id: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("jobs")
    .select("*")
    .eq("id", id)
    .eq("status", "active")
    .maybeSingle();
  return data as Job | null;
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

      <div className="animate-fade-in-up">
        <h1 className="text-2xl font-semibold tracking-tight">{job.title}</h1>
        <p className="mt-1 text-foreground/60">
          {job.company_name} &middot;{" "}
          <span className="capitalize">{job.location_type}</span>
          {job.region_restriction ? ` (${job.region_restriction})` : ""}
        </p>
        {job.salary_range && (
          <p className="mt-1 font-medium text-foreground/80">{job.salary_range}</p>
        )}
      </div>

      <div className="mt-6">
        <AdSlot slot="job-detail-top" />
      </div>

      <article className="prose prose-sm mt-6 max-w-none whitespace-pre-wrap">
        {job.description}
      </article>

      <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-black/[0.06] pt-6">
        {job.apply_method === "platform_form" ? (
          <form action={applyToJob.bind(null, job.id)}>
            <button
              type="submit"
              className="rounded-md bg-accent px-5 py-2.5 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:-translate-y-0.5 hover:bg-accent-hover hover:shadow-md"
            >
              Apply with one click
            </button>
          </form>
        ) : (
          <>
            <a
              href={job.apply_url || job.external_url}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="rounded-md bg-accent px-5 py-2.5 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:-translate-y-0.5 hover:bg-accent-hover hover:shadow-md"
            >
              Apply on {job.apply_method === "email" ? "employer email" : "company site"}
            </a>
            <form action={applyToJob.bind(null, job.id)}>
              <button
                type="submit"
                className="rounded-md border border-black/10 px-5 py-2.5 text-sm transition-colors hover:bg-black/[0.03]"
              >
                Mark as applied
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
