"use client";

import Link from "next/link";
import { useTransition } from "react";
import { quickSetStatus } from "./actions";

const STATUSES = ["pending_review", "active", "expired", "flagged", "duplicate"];

export default function JobRow({
  job,
}: {
  job: { id: string; title: string; company_name: string; status: string; description: string | null };
}) {
  const [pending, startTransition] = useTransition();
  const missingDescription = !job.description || job.description.trim().length === 0;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-black/[0.06] bg-white p-4 shadow-sm transition-colors hover:border-accent/30">
      <div className="min-w-0">
        <p className="font-medium">
          {job.title} <span className="font-normal text-foreground/50">— {job.company_name}</span>
        </p>
        {missingDescription && <p className="mt-1 text-xs text-amber-600">Missing description</p>}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <select
          defaultValue={job.status}
          disabled={pending}
          onChange={(e) => startTransition(() => quickSetStatus(job.id, e.target.value))}
          className="rounded-md border border-black/10 bg-white px-2 py-1 text-xs transition-colors focus:border-accent focus:outline-none"
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <Link
          href={`/manage/${job.id}`}
          className="rounded-md border border-black/10 px-2 py-1 text-xs transition-colors hover:bg-black/[0.03]"
        >
          Edit
        </Link>
      </div>
    </div>
  );
}
