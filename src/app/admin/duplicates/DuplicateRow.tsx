"use client";

import { useTransition } from "react";
import { deleteDuplicate } from "./actions";

export default function DuplicateRow({
  jobAId,
  jobATitle,
  jobBId,
  jobBTitle,
  companyName,
  score,
}: {
  jobAId: string;
  jobATitle: string;
  jobBId: string;
  jobBTitle: string;
  companyName: string;
  score: number;
}) {
  const [pending, startTransition] = useTransition();

  function handleDelete(id: string, title: string) {
    if (!window.confirm(`Permanently delete "${title}"? This can't be undone.`)) return;
    startTransition(() => deleteDuplicate(id));
  }

  return (
    <div className="rounded-xl border border-black/[0.06] bg-white p-4 text-sm shadow-sm">
      <p className="flex items-center gap-2 text-xs text-foreground/50">
        {companyName}
        <span className="rounded-full bg-accent-soft px-2 py-0.5 font-medium text-accent">
          {Math.round(score * 100)}% match
        </span>
      </p>
      <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
        <div className="flex items-center justify-between gap-2 rounded-md border border-black/10 p-2">
          <span className="min-w-0 break-words">{jobATitle}</span>
          <button
            disabled={pending}
            onClick={() => handleDelete(jobAId, jobATitle)}
            className="shrink-0 rounded-md border border-red-600/30 px-2 py-1 text-xs text-red-600 transition-colors hover:bg-red-600/5 disabled:opacity-50"
          >
            Delete this copy
          </button>
        </div>
        <div className="flex items-center justify-between gap-2 rounded-md border border-black/10 p-2">
          <span className="min-w-0 break-words">{jobBTitle}</span>
          <button
            disabled={pending}
            onClick={() => handleDelete(jobBId, jobBTitle)}
            className="shrink-0 rounded-md border border-red-600/30 px-2 py-1 text-xs text-red-600 transition-colors hover:bg-red-600/5 disabled:opacity-50"
          >
            Delete this copy
          </button>
        </div>
      </div>
    </div>
  );
}
