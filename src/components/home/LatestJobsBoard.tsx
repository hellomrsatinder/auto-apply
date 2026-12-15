"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { formatRelativeTime } from "@/lib/salary";
import { isWorldwideRegion } from "@/lib/eligibility";
import { avatarColor, initials } from "@/lib/avatar";

export type LatestJob = {
  id: string;
  title: string;
  company_name: string;
  salary_range: string;
  region_restriction: string | null;
  categoryName: string | null;
  posted_at: string;
};

export default function LatestJobsBoard({
  jobs,
  totalWithSalary,
}: {
  jobs: LatestJob[];
  totalWithSalary: number;
}) {
  const categories = useMemo(
    () => [...new Set(jobs.map((j) => j.categoryName).filter((c): c is string => !!c))].slice(0, 5),
    [jobs],
  );

  const [filter, setFilter] = useState<string>("all");

  const filtered = jobs.filter((j) => filter === "all" || j.categoryName === filter).slice(0, 8);

  return (
    <section className="bg-background px-4 py-16 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-[1280px]">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold tracking-wide text-accent uppercase">Latest jobs</span>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              Fresh remote jobs, checked today
            </h2>
            <p className="mt-2 max-w-xl text-sm text-muted">
              Every job shows its salary range and who can apply. Sorted by highest pay, out of{" "}
              {totalWithSalary.toLocaleString()} jobs with a published salary.
            </p>
          </div>
          <Link
            href="/jobs"
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-accent hover:underline"
          >
            View all jobs <span aria-hidden>→</span>
          </Link>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setFilter("all")}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
              filter === "all" ? "bg-foreground text-white" : "border border-border text-foreground/70 hover:border-accent/30"
            }`}
          >
            All
          </button>
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setFilter(c)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                filter === c ? "bg-foreground text-white" : "border border-border text-foreground/70 hover:border-accent/30"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="mt-6 divide-y divide-border rounded-2xl border border-border bg-white">
          {filtered.length === 0 && <p className="p-5 text-sm text-muted">No jobs match that filter right now.</p>}
          {filtered.map((job) => (
            <Link
              key={job.id}
              href={`/jobs/${job.id}`}
              className="flex flex-wrap items-center gap-4 p-5 transition-colors hover:bg-background"
            >
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-bold text-white ${avatarColor(job.company_name)}`}
              >
                {initials(job.company_name)}
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="font-semibold text-foreground">
                  {job.title}{" "}
                  <span className="rounded-full bg-success-bg px-2 py-0.5 text-[11px] font-semibold text-success-foreground">
                    Verified
                  </span>
                </h3>
                <p className="mt-0.5 text-sm text-muted">
                  {job.company_name} · {formatRelativeTime(job.posted_at)}
                </p>
                <p className="mt-1.5 text-base font-bold text-foreground">{job.salary_range}</p>
              </div>
              <span
                className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${
                  isWorldwideRegion(job.region_restriction)
                    ? "bg-success-bg text-success-foreground"
                    : "bg-background text-foreground/70"
                }`}
              >
                {isWorldwideRegion(job.region_restriction) ? "Anywhere" : job.region_restriction}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
