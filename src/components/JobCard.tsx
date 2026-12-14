import Link from "next/link";
import type { Job } from "@/lib/types";
import { isLikelyEligible } from "@/lib/eligibility";
import { avatarColor, initials } from "@/lib/avatar";
import { formatRelativeTime } from "@/lib/salary";
import { applyToJob } from "@/app/jobs/[id]/actions";

const LOCATION_LABEL: Record<Job["location_type"], string> = {
  remote: "Remote",
  hybrid: "Hybrid",
  onsite: "Onsite",
};

const LOCATION_COLOR: Record<Job["location_type"], string> = {
  remote: "bg-success-bg text-success-foreground",
  hybrid: "bg-info-bg text-info-foreground",
  onsite: "bg-slate-100 text-slate-600",
};

const SNIPPET_LENGTH = 140;

function descriptionSnippet(job: Job): string | null {
  const source = job.summary || job.description;
  if (!source) return null;
  const flat = source.replace(/\s+/g, " ").trim();
  if (flat.length <= SNIPPET_LENGTH) return flat;
  return flat.slice(0, flat.lastIndexOf(" ", SNIPPET_LENGTH)) + "…";
}

export type JobCardJob = Job & {
  skills?: string[];
  companyVerified?: boolean;
  sourceName?: string | null;
};

export default function JobCard({
  job,
  index = 0,
  country,
}: {
  job: JobCardJob;
  index?: number;
  country?: string;
}) {
  const featured = job.is_featured;
  const eligible = country ? isLikelyEligible(job.region_restriction, country) : null;
  const snippet = descriptionSnippet(job);

  return (
    <div
      style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }}
      className={`animate-fade-in-up relative rounded-2xl p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg ${
        featured ? "bg-sidebar text-white ring-2 ring-accent" : "border border-black/[0.06] bg-white"
      }`}
    >
      <Link href={`/jobs/${job.id}`} className="absolute inset-0 rounded-2xl" aria-label={job.title} />

      <div className="pointer-events-none flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white ${avatarColor(job.company_name)}`}
          >
            {initials(job.company_name)}
          </span>
          <div className="min-w-0">
            <h2 className={`font-medium ${featured ? "text-white" : "text-foreground"}`}>{job.title}</h2>
            <p className={`mt-0.5 text-sm ${featured ? "text-sidebar-foreground" : "text-foreground/60"}`}>
              {job.company_name} · {formatRelativeTime(job.posted_at)}
            </p>
          </div>
        </div>
        {featured && (
          <span className="shrink-0 rounded-full bg-amber-500 px-2.5 py-1 text-xs font-bold text-white">
            Sponsored
          </span>
        )}
      </div>

      <div className="pointer-events-none mt-3 flex flex-wrap items-center gap-2">
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-medium ${
            featured ? "bg-white/10 text-white" : LOCATION_COLOR[job.location_type]
          }`}
        >
          {LOCATION_LABEL[job.location_type]}
          {job.region_restriction ? ` · ${job.region_restriction}` : ""}
        </span>
        {eligible !== null && (
          <span
            className={`rounded-full px-2.5 py-1 text-xs font-medium ${
              eligible
                ? "bg-success-bg text-success-foreground"
                : "bg-warning-bg text-warning-foreground"
            }`}
          >
            {eligible ? `Open to you in ${country}` : `May not be open to ${country}`}
          </span>
        )}
        {job.salary_range && (
          <span className={`text-sm font-medium ${featured ? "text-white" : "text-foreground/80"}`}>
            {job.salary_range}
          </span>
        )}
      </div>

      {snippet && (
        <p
          className={`pointer-events-none mt-2.5 line-clamp-2 text-sm ${
            featured ? "text-sidebar-foreground" : "text-foreground/60"
          }`}
        >
          {snippet}
        </p>
      )}

      {job.skills && job.skills.length > 0 && (
        <div className="pointer-events-none mt-2.5 flex flex-wrap gap-1.5">
          {job.skills.slice(0, 4).map((s) => (
            <span
              key={s}
              className={`rounded-full px-2 py-0.5 text-xs ${
                featured ? "bg-white/10 text-sidebar-foreground" : "bg-background text-foreground/60"
              }`}
            >
              {s}
            </span>
          ))}
        </div>
      )}

      <div
        className={`pointer-events-none mt-2.5 flex flex-wrap items-center gap-2 text-xs ${
          featured ? "text-sidebar-foreground/70" : "text-foreground/40"
        }`}
      >
        {job.companyVerified && (
          <span className={featured ? "text-white" : "text-success-foreground"}>
            ✓ Posted by a verified employer
          </span>
        )}
        {!job.companyVerified && job.sourceName && <span>↗ Originally posted on {job.sourceName}</span>}
      </div>

      <div className="relative z-10 mt-4 flex items-center gap-2">
        <button
          type="button"
          aria-label="Save job (coming soon)"
          title="Save job — coming soon"
          className={`relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors ${
            featured
              ? "border-white/20 text-white hover:bg-white/10"
              : "border-black/10 text-foreground/60 hover:bg-black/5"
          }`}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 3h12v18l-6-4-6 4z" />
          </svg>
        </button>
        {job.apply_method === "platform_form" ? (
          <form action={applyToJob.bind(null, job.id)}>
            <button
              type="submit"
              className="flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-sm font-semibold text-white transition-all hover:bg-accent-hover"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                <path d="M13 2L3 14h7l-1 8 11-14h-8l1-6z" />
              </svg>
              Quick apply
            </button>
          </form>
        ) : (
          <Link
            href={`/jobs/${job.id}`}
            className="flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-sm font-semibold text-white transition-all hover:bg-accent-hover"
          >
            View &amp; apply
          </Link>
        )}
      </div>
    </div>
  );
}
