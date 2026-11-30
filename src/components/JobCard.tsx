import Link from "next/link";
import type { Job } from "@/lib/types";

export default function JobCard({ job }: { job: Job }) {
  return (
    <Link
      href={`/jobs/${job.id}`}
      className="block rounded-lg border border-black/10 p-4 transition hover:border-black/30 dark:border-white/10 dark:hover:border-white/30"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-medium">{job.title}</h2>
          <p className="text-sm text-foreground/70">{job.company_name}</p>
        </div>
        <span className="shrink-0 rounded-full bg-foreground/5 px-2.5 py-1 text-xs capitalize">
          {job.location_type}
        </span>
      </div>
      {job.salary_range && (
        <p className="mt-2 text-sm text-foreground/70">{job.salary_range}</p>
      )}
      <p className="mt-2 text-xs text-foreground/50">
        Posted {new Date(job.posted_at).toLocaleDateString()}
      </p>
    </Link>
  );
}
