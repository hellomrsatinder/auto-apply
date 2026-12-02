"use client";

import { useTransition } from "react";
import { markDuplicate } from "./actions";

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

  return (
    <div className="rounded-lg border border-black/10 p-3 text-sm dark:border-white/10">
      <p className="text-xs text-foreground/60">
        {companyName} · similarity {Math.round(score * 100)}%
      </p>
      <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
        <div className="flex items-center justify-between rounded-md border border-black/10 p-2 dark:border-white/10">
          <span>{jobATitle}</span>
          <button
            disabled={pending}
            onClick={() => startTransition(() => markDuplicate(jobBId, jobAId))}
            className="shrink-0 rounded-md border border-red-600/40 px-2 py-1 text-xs text-red-600"
          >
            Mark as duplicate
          </button>
        </div>
        <div className="flex items-center justify-between rounded-md border border-black/10 p-2 dark:border-white/10">
          <span>{jobBTitle}</span>
          <button
            disabled={pending}
            onClick={() => startTransition(() => markDuplicate(jobAId, jobBId))}
            className="shrink-0 rounded-md border border-red-600/40 px-2 py-1 text-xs text-red-600"
          >
            Mark as duplicate
          </button>
        </div>
      </div>
    </div>
  );
}
