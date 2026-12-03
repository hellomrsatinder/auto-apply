"use client";

import { useTransition } from "react";
import { suspendUser, verifyCompany } from "./users/actions";
import { generateImpersonationLink } from "./users/actions";

export default function QuickUserRow({
  id,
  email,
  companyId,
  needsVerification,
}: {
  id: string;
  email: string;
  companyId: string | null;
  needsVerification: boolean;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex shrink-0 gap-2 text-xs font-medium">
      {needsVerification && companyId && (
        <button
          disabled={pending}
          onClick={() => startTransition(() => verifyCompany(companyId))}
          className="text-accent hover:underline"
        >
          Verify
        </button>
      )}
      <button
        disabled={pending}
        onClick={() => startTransition(async () => { await generateImpersonationLink(id, email); })}
        className="text-accent hover:underline"
      >
        View as user
      </button>
      <button
        disabled={pending}
        onClick={() => startTransition(() => suspendUser(id, "Flagged from overview"))}
        className="text-danger-foreground hover:underline"
      >
        Suspend
      </button>
    </div>
  );
}
