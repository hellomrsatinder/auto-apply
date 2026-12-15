"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { formatRelativeTime } from "@/lib/salary";
import { avatarColor, initials } from "@/lib/avatar";

export type TopPayingJob = {
  id: string;
  title: string;
  company_name: string;
  salary_range: string;
  salaryValue: number;
  location_type: "remote" | "hybrid" | "onsite";
  region_restriction: string | null;
  categoryName: string | null;
  posted_at: string;
};

function isWorldwide(region: string | null) {
  if (!region) return true;
  const r = region.toLowerCase();
  return r.includes("worldwide") || r.includes("anywhere") || r.includes("global");
}

export default function TopPayingBoard({
  jobs,
  minThreshold,
  totalWithSalary,
}: {
  jobs: TopPayingJob[];
  minThreshold: number;
  totalWithSalary: number;
}) {
  const categories = useMemo(
    () => [...new Set(jobs.map((j) => j.categoryName).filter((c): c is string => !!c))].slice(0, 3),
    [jobs],
  );

  const [filter, setFilter] = useState<string>("all");

  const filtered = jobs
    .filter((j) => {
      if (filter === "all") return true;
      if (filter === "200k") return j.salaryValue >= 200_000;
      if (filter === "worldwide") return isWorldwide(j.region_restriction);
      return j.categoryName === filter;
    })
    .slice(0, 6);

  const thresholdLabel = `$${Math.round(minThreshold / 1000)}k+`;

  const pills: { key: string; label: string }[] = [
    { key: "all", label: `All ${thresholdLabel}` },
    { key: "200k", label: "$200k+" },
    ...categories.map((c) => ({ key: c, label: c })),
    { key: "worldwide", label: "Worldwide only" },
  ];

  return (
    <section className="relative overflow-hidden bg-accent px-4 py-16 text-white sm:px-6 sm:py-20">
      <div
        aria-hidden
        className="animate-blob pointer-events-none absolute -top-32 -right-16 h-80 w-80 rounded-full bg-white/10 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-warning-foreground/10 blur-3xl"
      />
      <div className="relative mx-auto max-w-[1280px]">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div>
            <span className="inline-block rounded-full bg-warning-bg px-3 py-1 text-xs font-bold tracking-wide text-warning-foreground uppercase">
              Top-paying this week
            </span>
            <h2 className="mt-4 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Remote jobs paying {thresholdLabel} and up
            </h2>
            <p className="mt-2 max-w-xl text-sm text-white/70">
              Only roles where the employer published a salary range. Ranges are what the
              employer posted, not a promise of pay.
            </p>
          </div>
          <Link
            href="/jobs"
            className="shrink-0 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-accent shadow-sm transition-colors hover:bg-white/90"
          >
            See all {totalWithSalary.toLocaleString()} jobs with a published salary
          </Link>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {pills.map((p) => (
            <button
              key={p.key}
              type="button"
              onClick={() => setFilter(p.key)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                filter === p.key
                  ? "bg-white text-accent"
                  : "border border-white/20 text-white/80 hover:border-white/40 hover:bg-white/10"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.length === 0 && (
            <p className="text-sm text-white/70">No jobs match that filter right now.</p>
          )}
          {filtered.map((job) => (
            <Link
              key={job.id}
              href={`/jobs/${job.id}`}
              className="animate-fade-in-up group rounded-2xl border border-white/10 bg-white/[0.08] p-5 shadow-sm backdrop-blur-sm transition-all hover:-translate-y-1 hover:border-white/20 hover:bg-white/[0.14] hover:shadow-xl"
            >
              <div className="flex items-start justify-between gap-2">
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ring-2 ring-white/20 ${avatarColor(job.company_name)}`}
                >
                  {initials(job.company_name)}
                </span>
                <span className="text-xs text-white/50">{formatRelativeTime(job.posted_at)}</span>
              </div>
              <p className="mt-4 inline-block rounded-lg bg-warning-bg px-2.5 py-1 text-xl font-extrabold text-warning-foreground">
                {job.salary_range}
              </p>
              <h3 className="mt-3 font-semibold text-white transition-colors group-hover:text-white/90">
                {job.title}
              </h3>
              <p className="mt-0.5 text-sm text-white/55">{job.company_name}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                    isWorldwide(job.region_restriction)
                      ? "bg-success-bg text-success-foreground"
                      : "bg-white/10 text-white/80"
                  }`}
                >
                  {isWorldwide(job.region_restriction) ? "Worldwide" : job.region_restriction}
                </span>
                {job.categoryName && (
                  <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-medium text-white/80">
                    {job.categoryName}
                  </span>
                )}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
