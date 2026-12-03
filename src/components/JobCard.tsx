import Link from "next/link";
import type { Job } from "@/lib/types";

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

export type JobCardJob = Job & {
  skills?: string[];
  companyVerified?: boolean;
  sourceName?: string | null;
};

export default function JobCard({ job, index = 0 }: { job: JobCardJob; index?: number }) {
  return (
    <Link
      href={`/jobs/${job.id}`}
      style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }}
      className="animate-fade-in-up block rounded-xl border border-black/[0.06] bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-accent/30 hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-medium text-foreground">{job.title}</h2>
          <p className="mt-0.5 text-sm text-foreground/60">{job.company_name}</p>
        </div>
        {job.is_featured && (
          <span className="shrink-0 rounded-full bg-accent px-2.5 py-1 text-xs font-medium text-white">
            Sponsored
          </span>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${LOCATION_COLOR[job.location_type]}`}>
          {LOCATION_LABEL[job.location_type]}
          {job.region_restriction ? ` · ${job.region_restriction}` : ""}
        </span>
        {job.salary_range && (
          <span className="text-sm font-medium text-foreground/80">{job.salary_range}</span>
        )}
      </div>

      {job.skills && job.skills.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {job.skills.slice(0, 4).map((s) => (
            <span key={s} className="rounded-full bg-background px-2 py-0.5 text-xs text-foreground/60">
              {s}
            </span>
          ))}
        </div>
      )}

      <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-foreground/40">
        <span>Posted {new Date(job.posted_at).toLocaleDateString()}</span>
        {job.companyVerified && (
          <span className="text-success-foreground">✓ Posted by a verified employer</span>
        )}
        {!job.companyVerified && job.sourceName && <span>Originally posted on {job.sourceName}</span>}
      </div>
    </Link>
  );
}
