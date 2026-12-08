"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { bulkReject, bulkSetStatus, markAsDuplicate } from "./actions";
import QuickEditModal from "./QuickEditModal";
import AddCompanyModal from "./AddCompanyModal";

export type ManageJobRow = {
  id: string;
  title: string;
  company_name: string;
  status: string;
  description: string;
  summary: string | null;
  externalUrl: string;
  applicationsCount: number;
  companyId: string | null;
  salary_range: string | null;
  location_type: string;
  region_restriction: string | null;
  category_id: string | null;
  posted_at: string;
  scrapedAt: string | null;
  sourceName: string | null;
  postedByEmployer: boolean;
  categoryName: string | null;
  skills: string[];
  skillIds: string[];
  duplicateOf: { id: string; title: string; score: number } | null;
  industry: string | null;
  teamSize: string | null;
  website: string | null;
  companyLinkedin: string | null;
  contactId: string | null;
  hiringPersonName: string | null;
  hiringPersonEmail: string | null;
  hiringPersonLinkedin: string | null;
};

export default function ManageTable({ jobs, allSkills }: { jobs: ManageJobRow[]; allSkills: { id: string; name: string }[] }) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [pending, startTransition] = useTransition();
  const [quickEditId, setQuickEditId] = useState<string | null>(null);
  const quickEditJob = jobs.find((j) => j.id === quickEditId) ?? null;
  const [addCompanyId, setAddCompanyId] = useState<string | null>(null);
  const addCompanyJob = jobs.find((j) => j.id === addCompanyId) ?? null;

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

  function handleDeleteOne(job: ManageJobRow) {
    if (!window.confirm(`Permanently delete "${job.title}"? This can't be undone.`)) return;
    startTransition(() => bulkReject([job.id]));
  }

  function handleDeleteSelected() {
    if (!window.confirm(`Permanently delete ${selected.size} job${selected.size === 1 ? "" : "s"}? This can't be undone.`)) return;
    runBulk((ids) => bulkReject(ids));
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
            onClick={handleDeleteSelected}
            className="rounded-md border border-red-600/30 bg-white px-3 py-1.5 text-xs font-medium text-red-600 transition-colors hover:bg-red-600/5 disabled:opacity-50"
          >
            Delete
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
            <th className="py-3 pr-4 font-medium">Platform</th>
            <th className="py-3 pr-4 font-medium">Location</th>
            <th className="py-3 pr-4 font-medium">Company</th>
            <th className="py-3 pr-4 font-medium">Contact</th>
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
                  <a href={job.externalUrl} target="_blank" rel="noreferrer" className="font-medium hover:text-accent hover:underline">
                    {job.title}
                  </a>
                  <p className="text-foreground/60">
                    {job.companyId ? (
                      <Link href={`/admin/companies/${job.companyId}`} className="hover:text-accent hover:underline">
                        {job.company_name}
                      </Link>
                    ) : (
                      job.company_name
                    )}{" "}
                    · Posted {new Date(job.posted_at).toLocaleDateString()}
                    {job.scrapedAt && <> · Scraped {new Date(job.scrapedAt).toLocaleDateString()}</>}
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
                <td className="py-3 pr-4 text-foreground/70">
                  {job.companyId ? (
                    <Link href={`/admin/companies/${job.companyId}`} className="font-medium text-accent hover:underline">
                      {job.company_name}
                    </Link>
                  ) : (
                    <p className="font-medium">{job.company_name}</p>
                  )}
                  {job.industry && <p className="mt-0.5">{job.industry}</p>}
                  {job.teamSize && <p className="text-foreground/50">{job.teamSize} people</p>}
                  {(job.website || job.companyLinkedin) && (
                    <div className="mt-0.5 flex gap-2 text-xs">
                      {job.website && (
                        <a href={job.website} target="_blank" rel="noreferrer" className="text-accent hover:underline">
                          Website ↗
                        </a>
                      )}
                      {job.companyLinkedin && (
                        <a href={job.companyLinkedin} target="_blank" rel="noreferrer" className="text-accent hover:underline">
                          LinkedIn ↗
                        </a>
                      )}
                    </div>
                  )}
                  {!job.companyId && (
                    <button
                      onClick={() => setAddCompanyId(job.id)}
                      className="mt-0.5 text-xs text-accent hover:underline"
                    >
                      + Add company details
                    </button>
                  )}
                </td>
                <td className="py-3 pr-4 text-foreground/70">
                  {job.hiringPersonName || job.hiringPersonEmail || job.hiringPersonLinkedin ? (
                    <>
                      {job.hiringPersonName && <p>{job.hiringPersonName}</p>}
                      <div className="mt-0.5 flex gap-2 text-xs">
                        {job.hiringPersonEmail && (
                          <a href={`mailto:${job.hiringPersonEmail}`} className="text-accent hover:underline">
                            {job.hiringPersonEmail}
                          </a>
                        )}
                        {job.hiringPersonLinkedin && (
                          <a href={job.hiringPersonLinkedin} target="_blank" rel="noreferrer" className="text-accent hover:underline">
                            LinkedIn ↗
                          </a>
                        )}
                      </div>
                    </>
                  ) : (
                    <span title="Not scraped for this job" className="text-foreground/40">—</span>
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
                  {job.applicationsCount > 0 ? (
                    <Link href={`/manage/${job.id}?tab=applicants`} className="text-accent hover:underline">
                      {job.applicationsCount}
                    </Link>
                  ) : (
                    0
                  )}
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
                      View
                    </Link>
                    <button
                      onClick={() => setQuickEditId(job.id)}
                      className="rounded-md border border-black/10 px-2 py-1 text-xs transition-colors hover:bg-black/[0.03]"
                    >
                      Quick edit
                    </button>
                    <button
                      disabled={pending}
                      onClick={() => handleDeleteOne(job)}
                      className="rounded-md border border-red-600/30 px-2 py-1 text-xs text-red-600 transition-colors hover:bg-red-600/5 disabled:opacity-50"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
          {jobs.length === 0 && (
            <tr>
              <td colSpan={10} className="px-4 py-8 text-center text-sm text-foreground/60">
                No jobs match those filters.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {quickEditJob && (
        <QuickEditModal
          job={{
            id: quickEditJob.id,
            title: quickEditJob.title,
            companyId: quickEditJob.companyId,
            contactId: quickEditJob.contactId,
            hiringPersonName: quickEditJob.hiringPersonName,
            hiringPersonEmail: quickEditJob.hiringPersonEmail,
            skillIds: quickEditJob.skillIds,
          }}
          allSkills={allSkills}
          onClose={() => setQuickEditId(null)}
        />
      )}

      {addCompanyJob && (
        <AddCompanyModal
          jobId={addCompanyJob.id}
          companyName={addCompanyJob.company_name}
          onClose={() => setAddCompanyId(null)}
        />
      )}
    </div>
  );
}
