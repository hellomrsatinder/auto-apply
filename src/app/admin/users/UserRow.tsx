"use client";

import { useState, useTransition } from "react";
import {
  generateImpersonationLink,
  setUserRole,
  suspendUser,
  unsuspendUser,
} from "./actions";
import type { UserRole } from "@/lib/types";

const ROLES: UserRole[] = ["job_seeker", "hiring_person", "jobs_manager", "blogger", "super_admin"];

export default function UserRow({
  id,
  email,
  fullName,
  role,
  isSuspended,
  suspendedReason,
}: {
  id: string;
  email: string;
  fullName: string | null;
  role: UserRole;
  isSuspended: boolean;
  suspendedReason: string | null;
}) {
  const [pending, startTransition] = useTransition();
  const [link, setLink] = useState<string | null>(null);
  const [reason, setReason] = useState("");

  return (
    <tr className="border-b border-black/[0.04] align-top transition-colors last:border-b-0 hover:bg-surface">
      <td className="px-4 py-3 pr-4">
        <p className="font-medium">{fullName ?? "—"}</p>
        <p className="text-foreground/60">{email}</p>
        {isSuspended && (
          <p className="mt-1 text-xs text-red-600">
            Suspended{suspendedReason ? `: ${suspendedReason}` : ""}
          </p>
        )}
      </td>
      <td className="py-3 pr-4">
        <select
          defaultValue={role}
          disabled={pending}
          onChange={(e) => startTransition(() => setUserRole(id, e.target.value as UserRole))}
          className="rounded-md border border-black/10 bg-white px-2 py-1 text-sm transition-colors focus:border-accent focus:outline-none"
        >
          {ROLES.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </td>
      <td className="py-3 pr-4">
        {isSuspended ? (
          <button
            disabled={pending}
            onClick={() => startTransition(() => unsuspendUser(id))}
            className="rounded-md border border-black/10 px-2 py-1 text-xs transition-colors hover:bg-black/[0.03]"
          >
            Unsuspend
          </button>
        ) : (
          <div className="flex flex-col gap-1">
            <input
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Reason"
              className="w-32 rounded-md border border-black/10 bg-white px-2 py-1 text-xs transition-colors focus:border-accent focus:outline-none"
            />
            <button
              disabled={pending}
              onClick={() => startTransition(() => suspendUser(id, reason))}
              className="rounded-md border border-red-600/30 px-2 py-1 text-xs text-red-600 transition-colors hover:bg-red-600/5"
            >
              Suspend
            </button>
          </div>
        )}
      </td>
      <td className="py-3 pr-4">
        <button
          disabled={pending}
          onClick={() =>
            startTransition(async () => {
              const result = await generateImpersonationLink(id, email);
              setLink(result);
            })
          }
          className="rounded-md border border-black/10 px-2 py-1 text-xs transition-colors hover:bg-black/[0.03]"
        >
          Generate impersonation link
        </button>
        {link && (
          <p className="mt-1 max-w-xs break-all text-xs text-foreground/60">
            Open in a private window (logs you in as this user):{" "}
            <a href={link} className="text-accent underline">
              {link}
            </a>
          </p>
        )}
      </td>
    </tr>
  );
}
