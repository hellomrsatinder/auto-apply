"use client";

import { useState, useTransition } from "react";
import {
  dismissReport,
  resolveReport,
  setCompanyFlagged,
  setJobFeatured,
  setJobStatus,
} from "./actions";

export function ReportActions({ reportId }: { reportId: string }) {
  const [pending, startTransition] = useTransition();
  return (
    <div className="flex gap-2">
      <button
        disabled={pending}
        onClick={() => startTransition(() => resolveReport(reportId))}
        className="rounded-md border border-black/10 px-2 py-1 text-xs transition-colors hover:bg-black/[0.03]"
      >
        Resolve
      </button>
      <button
        disabled={pending}
        onClick={() => startTransition(() => dismissReport(reportId))}
        className="rounded-md border border-black/10 px-2 py-1 text-xs transition-colors hover:bg-black/[0.03]"
      >
        Dismiss
      </button>
    </div>
  );
}

export function JobFlagToggle({
  jobId,
  status,
  isFeatured,
}: {
  jobId: string;
  status: string;
  isFeatured: boolean;
}) {
  const [pending, startTransition] = useTransition();
  return (
    <div className="flex gap-2">
      {status === "flagged" ? (
        <button
          disabled={pending}
          onClick={() => startTransition(() => setJobStatus(jobId, "active"))}
          className="rounded-md border border-black/10 px-2 py-1 text-xs transition-colors hover:bg-black/[0.03]"
        >
          Restore
        </button>
      ) : (
        <button
          disabled={pending}
          onClick={() => startTransition(() => setJobStatus(jobId, "flagged"))}
          className="rounded-md border border-red-600/30 px-2 py-1 text-xs text-red-600 transition-colors hover:bg-red-600/5"
        >
          Flag as spam
        </button>
      )}
      <button
        disabled={pending}
        onClick={() => startTransition(() => setJobFeatured(jobId, !isFeatured))}
        className="rounded-md border border-black/10 px-2 py-1 text-xs transition-colors hover:bg-black/[0.03]"
      >
        {isFeatured ? "Unfeature" : "Feature"}
      </button>
    </div>
  );
}

export function CompanyFlagToggle({
  companyId,
  isFlagged,
}: {
  companyId: string;
  isFlagged: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [reason, setReason] = useState("");

  if (isFlagged) {
    return (
      <button
        disabled={pending}
        onClick={() => startTransition(() => setCompanyFlagged(companyId, false, ""))}
        className="rounded-md border border-black/10 px-2 py-1 text-xs transition-colors hover:bg-black/[0.03]"
      >
        Unflag
      </button>
    );
  }

  return (
    <div className="flex gap-1">
      <input
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        placeholder="Reason"
        className="w-28 rounded-md border border-black/10 bg-white px-2 py-1 text-xs transition-colors focus:border-accent focus:outline-none"
      />
      <button
        disabled={pending}
        onClick={() => startTransition(() => setCompanyFlagged(companyId, true, reason))}
        className="rounded-md border border-red-600/30 px-2 py-1 text-xs text-red-600 transition-colors hover:bg-red-600/5"
      >
        Flag
      </button>
    </div>
  );
}
