"use client";

import Link from "next/link";
import { useTransition } from "react";
import { setCompanyFlagged, setJobStatus } from "./moderation/actions";

export default function FraudAlertActions({
  entityType,
  entityId,
}: {
  entityType: string;
  entityId: string;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <div className="mt-2 flex items-center gap-2">
      {entityType === "company" ? (
        <button
          disabled={pending}
          onClick={() => startTransition(() => setCompanyFlagged(entityId, true, "Reported as fraud"))}
          className="rounded-md bg-danger-foreground/90 px-2.5 py-1 text-xs font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          Suspend company
        </button>
      ) : (
        <button
          disabled={pending}
          onClick={() => startTransition(() => setJobStatus(entityId, "flagged"))}
          className="rounded-md bg-danger-foreground/90 px-2.5 py-1 text-xs font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          Remove job
        </button>
      )}
      <Link href="/admin/moderation" className="rounded-md border border-black/10 bg-white px-2.5 py-1 text-xs font-medium transition-colors hover:bg-black/[0.03]">
        Open
      </Link>
    </div>
  );
}
