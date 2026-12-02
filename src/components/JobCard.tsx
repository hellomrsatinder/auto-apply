import Link from "next/link";
import type { Job } from "@/lib/types";

const LOCATION_LABEL: Record<Job["location_type"], string> = {
  remote: "Remote",
  hybrid: "Hybrid",
  onsite: "Onsite",
};

export default function JobCard({ job, index = 0 }: { job: Job; index?: number }) {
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
        <span className="shrink-0 rounded-full bg-accent/10 px-2.5 py-1 text-xs font-medium text-accent">
          {LOCATION_LABEL[job.location_type]}
        </span>
      </div>
      {job.salary_range && (
        <p className="mt-3 text-sm font-medium text-foreground/80">{job.salary_range}</p>
      )}
      <p className="mt-2 text-xs text-foreground/40">
        Posted {new Date(job.posted_at).toLocaleDateString()}
      </p>
    </Link>
  );
}
