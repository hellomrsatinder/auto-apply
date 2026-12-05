"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { bulkReject, bulkSetStatus, markAsDuplicate } from "./actions";

export type ManageJobRow = {
  id: string;
  title: string;
  company_name: string;
  status: string;
  description: string;
  summary: string | null;
  applyUrl: string | null;
  applicantCount: number | null;
  salary_range: string | null;
  location_type: string;
  region_restriction: string | null;
  category_id: string | null;
  posted_at: string;
  sourceName: string | null;
  postedByEmployer: boolean;
  categoryName: string | null;
  skills: string[];
  duplicateOf: { id: string; title: string; score: number } | null;
};

export default function ManageTable({ jobs }: { jobs: ManageJobRow[] }) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [pending, startTransition] = useTransition();

  const allSelected = jobs.length > 0 && selected.size === jobs.length;

  function toggleAll() {
    setSelected(allSelected ? new Set() : new Set(jobs.map((j) => j.id)));
  }

  function toggleOne(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function runBulk(action: (ids: string[]) => Promise<void>) {
    const ids = [...selected];
    startTransition(async () => {
      await action(ids);
      setSelected(new Set());
    });
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-black/[0.06] bg-white shadow-sm">
      {selected.size > 0 && (
        <div className="flex flex-wrap items-center gap-2 border-b border-black/[0.06] bg-accent-soft px-4 py-3">
          <span className="text-sm font-medium text-accent">{selected.size} selected</span>
          <button
            disabled={pending}
            onClick={() => runBulk((ids) => bulkSetStatus(ids, "active"))}
            className="rounded-md bg-accent px-3 py-1.5 text-xs font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover disabled:opacity-50"
          >
            Approve
          </button>
          <button
            disabled={pending}
            onClick={() => runBulk((ids) => bulkSetStatus(ids, "expired"))}
            className="rounded-md border border-black/10 bg-white px-3 py-1.5 text-xs font-medium transition-colors hover:bg-black/[0.03] disabled:opacity-50"
          >
            Mark expired
          </button>
          <button
            disabled={pending}
            onClick={() => runBulk((ids) => bulkReject(ids))}
            className="rounded-md border border-red-600/30 bg-white px-3 py-1.5 text-xs font-medium text-red-600 transition-colors hover:bg-red-600/5 disabled:opacity-50"
          >
            Reject
          </button>
        </div>
      )}

      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-black/[0.06] text-xs uppercase tracking-wide text-foreground/40">
            <th className="w-10 px-4 py-3">
              <input type="checkbox" checked={allSelected} onChange={toggleAll} className="accent-accent" />
            </th>
            <th className="py-3 pr-4 font-medium">Job</th>
            <th className="py-3 pr-4 font-medium">Source</th>
            <th className="py-3 pr-4 font-medium">Remote scope</th>
            <th className="py-3 pr-4 font-medium">Category &amp; skills</th>
            <th className="py-3 pr-4 font-medium">Applicants</th>
            <th className="py-3 pr-4 font-medium">Flags</th>
            <th className="py-3 pr-4 font-medium">Actions</th>
          </tr>
        </thead>
        <tbody>
          {jobs.map((job) => {
            const missingDescription = !job.description || job.description.trim().length === 0;
            const missingCategory = !job.category_id;
            const missingSalary = !job.salary_range;
            return (
              <tr key={job.id} className="border-b border-black/[0.04] align-top last:border-b-0 hover:bg-surface">
                <td className="px-4 py-3">
                  <input
                    type="checkbox"
                    checked={selected.has(job.id)}
                    onChange={() => toggleOne(job.id)}
                    className="accent-accent"
                  />
                </td>
                <td className="py-3 pr-4">
                  <p className="font-medium">{job.title}</p>
                  <p className="text-foreground/60">
                    {job.company_name} · {new Date(job.posted_at).toLocaleDateString()}
                  </p>
                  {job.summary && <p className="mt-1 line-clamp-2 max-w-sm text-xs text-foreground/50">{job.summary}</p>}
                </td>
                <td className="py-3 pr-4 text-foreground/70">
                  {job.postedByEmployer ? "Employer" : (job.sourceName ?? "—")}
                </td>
                <td className="py-3 pr-4">
                  {job.region_restriction ? (
                    <span className="rounded-full bg-success-bg px-2 py-1 text-xs font-medium text-success-foreground">
                      {job.region_restriction}
                    </span>
                  ) : job.location_type === "remote" ? (
                    <span className="rounded-full bg-warning-bg px-2 py-1 text-xs font-medium text-warning-foreground">
                      Unclear
                    </span>
                  ) : (
                    <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600 capitalize">
                      {job.location_type}
                    </span>
                  )}
                </td>
                <td className="py-3 pr-4">
                  <p>{job.categoryName ?? <span className="text-foreground/40">—</span>}</p>
                  {job.skills.length > 0 && (
                    <div className="mt-1 flex flex-wrap gap-1">
                      {job.skills.slice(0, 3).map((s) => (
                        <span key={s} className="rounded-full bg-accent-soft px-2 py-0.5 text-xs text-accent">
                          {s}
                        </span>
                      ))}
                    </div>
                  )}
                </td>
                <td className="py-3 pr-4 text-foreground/70">
                  {job.applicantCount ?? <span title="Not tracked for this job" className="text-foreground/40">—</span>}
                </td>
                <td className="py-3 pr-4">
                  <div className="flex flex-col items-start gap-1">
                    {missingDescription && (
                      <span className="rounded-full bg-danger-bg px-2 py-0.5 text-xs text-danger-foreground">
                        Missing description
                      </span>
                    )}
                    {missingCategory && (
                      <span className="rounded-full bg-warning-bg px-2 py-0.5 text-xs text-warning-foreground">
                        No category
                      </span>
                    )}
                    {missingSalary && (
                      <span className="rounded-full bg-warning-bg px-2 py-0.5 text-xs text-warning-foreground">
                        Salary range missing
                      </span>
                    )}
                    {job.duplicateOf && (
                      <button
                        disabled={pending}
                        onClick={() => startTransition(() => markAsDuplicate(job.duplicateOf!.id, job.id))}
                        className="rounded-full bg-accent-soft px-2 py-0.5 text-xs text-accent hover:underline"
                        title={`Matches "${job.duplicateOf.title}"`}
                      >
                        Possible duplicate · {Math.round(job.duplicateOf.score * 100)}%
                      </button>
                    )}
                  </div>
                </td>
                <td className="py-3 pr-4">
                  <div className="flex items-center gap-1.5">
                    <Link
                      href={`/manage/${job.id}`}
                      className="rounded-md border border-black/10 px-2 py-1 text-xs transition-colors hover:bg-black/[0.03]"
                    >
                      Edit
                    </Link>
                    {job.applyUrl && (
                      <a
                        href={job.applyUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-md border border-black/10 px-2 py-1 text-xs transition-colors hover:bg-black/[0.03]"
                      >
                        Apply ↗
                      </a>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
          {jobs.length === 0 && (
            <tr>
              <td colSpan={8} className="px-4 py-8 text-center text-sm text-foreground/60">
                No jobs match those filters.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
