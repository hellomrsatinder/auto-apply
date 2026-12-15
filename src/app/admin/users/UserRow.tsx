"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import {
  generateImpersonationLink,
  setUserPlan,
  setUserRole,
  suspendUser,
  unsuspendUser,
  verifyCompany,
} from "./actions";
import type { UserRole } from "@/lib/types";

const ROLES: UserRole[] = ["job_seeker", "hiring_person", "jobs_manager", "blogger", "super_admin"];

const AVATAR_COLORS = ["bg-accent", "bg-success-foreground", "bg-warning-foreground", "bg-info-foreground", "bg-danger-foreground", "bg-slate-600"];

function avatarColor(seed: string) {
  const sum = seed.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
  return AVATAR_COLORS[sum % AVATAR_COLORS.length];
}

function initials(name: string | null, email: string) {
  if (name && name.trim()) {
    const parts = name.trim().split(/\s+/);
    return parts.length > 1 ? `${parts[0][0]}${parts[1][0]}`.toUpperCase() : parts[0].slice(0, 2).toUpperCase();
  }
  return email.slice(0, 2).toUpperCase();
}

function formatJoined(dateStr: string) {
  const d = new Date(dateStr);
  const sameYear = d.getFullYear() === new Date().getFullYear();
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: sameYear ? undefined : "numeric" });
}

function timeAgo(dateStr: string | null) {
  if (!dateStr) return "Never";
  const minutes = Math.floor((Date.now() - new Date(dateStr).getTime()) / 60000);
  if (minutes < 1) return "Now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} d ago`;
  return formatJoined(dateStr);
}

function OverflowMenu({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="More actions"
        className="rounded-md px-2 py-1 text-foreground/50 transition-colors hover:bg-black/[0.04] hover:text-foreground"
      >
        •••
      </button>
      {open && (
        <div
          onClick={() => setOpen(false)}
          className="absolute right-0 z-10 mt-1 w-40 rounded-md border border-black/[0.06] bg-white py-1 text-sm shadow-md"
        >
          {children}
        </div>
      )}
    </div>
  );
}

export default function UserRow({
  id,
  email,
  fullName,
  role,
  plan,
  planId,
  plans,
  isSuspended,
  suspendedReason,
  createdAt,
  lastActive,
  companyId,
  companyVerification,
}: {
  id: string;
  email: string;
  fullName: string | null;
  role: UserRole;
  plan: string;
  planId: string | null;
  plans: { id: string; name: string }[];
  isSuspended: boolean;
  suspendedReason: string | null;
  createdAt: string;
  lastActive: string | null;
  companyId: string | null;
  companyVerification: string | null;
}) {
  const [pending, startTransition] = useTransition();
  const [link, setLink] = useState<string | null>(null);

  const verificationLabel =
    companyVerification === "verified"
      ? "Verified company"
      : companyVerification === "pending"
        ? "Documents in review"
        : companyVerification === "unverified"
          ? "Unverified company"
          : "—";
  const verificationColor =
    companyVerification === "verified"
      ? "text-success-foreground"
      : companyVerification === "pending"
        ? "text-warning-foreground"
        : "text-foreground/50";

  function handleSuspend() {
    const reason = window.prompt("Reason for suspending this account (optional):");
    if (reason === null) return;
    startTransition(() => suspendUser(id, reason));
  }

  function handleViewAsUser() {
    startTransition(async () => {
      const result = await generateImpersonationLink(id, email);
      setLink(result);
    });
  }

  return (
    <tr className="border-b border-black/[0.04] align-top transition-colors last:border-b-0 hover:bg-surface">
      <td className="px-4 py-3 pr-4">
        <div className="flex items-start gap-2.5">
          <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white ${avatarColor(id)}`}>
            {initials(fullName, email)}
          </span>
          <div className="min-w-0">
            <p className="truncate font-medium">{fullName ?? "—"}</p>
            <p className="truncate text-foreground/60">{email}</p>
            {isSuspended && (
              <p className="mt-1 text-xs text-danger-foreground">
                Suspended{suspendedReason ? `: ${suspendedReason}` : ""}
              </p>
            )}
          </div>
        </div>
      </td>
      <td className="py-3 pr-4">
        <select
          defaultValue={role}
          disabled={pending}
          onChange={(e) => startTransition(() => setUserRole(id, e.target.value as UserRole))}
          className="-mx-1 rounded-md border border-transparent bg-transparent px-1 py-0.5 text-sm capitalize transition-colors hover:bg-black/[0.03] focus:border-accent focus:bg-white focus:outline-none"
        >
          {ROLES.map((r) => (
            <option key={r} value={r}>
              {r.replace(/_/g, " ")}
            </option>
          ))}
        </select>
      </td>
      <td className="py-3 pr-4 text-foreground/70">
        {role === "job_seeker" ? (
          <select
            defaultValue={planId ?? ""}
            disabled={pending}
            onChange={(e) => startTransition(() => setUserPlan(id, e.target.value || null))}
            className="-mx-1 rounded-md border border-transparent bg-transparent px-1 py-0.5 text-sm transition-colors hover:bg-black/[0.03] focus:border-accent focus:bg-white focus:outline-none"
          >
            <option value="">Free (no plan)</option>
            {plans.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        ) : (
          plan
        )}
      </td>
      <td className={`py-3 pr-4 font-medium ${verificationColor}`}>{verificationLabel}</td>
      <td className="py-3 pr-4">
        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${isSuspended ? "bg-slate-200 text-slate-600" : "bg-success-bg text-success-foreground"}`}>
          {isSuspended ? "Suspended" : "Active"}
        </span>
      </td>
      <td className="py-3 pr-4 whitespace-nowrap text-foreground/70">{formatJoined(createdAt)}</td>
      <td className="py-3 pr-4 whitespace-nowrap text-foreground/70">{timeAgo(lastActive)}</td>
      <td className="py-3 pr-4">
        <div className="flex items-center gap-1.5">
          {isSuspended ? (
            <button
              disabled={pending}
              onClick={() => startTransition(() => unsuspendUser(id))}
              className="rounded-md bg-accent px-2.5 py-1 text-xs font-medium text-accent-foreground transition-colors hover:bg-accent-hover disabled:opacity-50"
            >
              Restore
            </button>
          ) : companyVerification === "pending" && companyId ? (
            <button
              disabled={pending}
              onClick={() => startTransition(() => verifyCompany(companyId))}
              className="rounded-md bg-accent px-2.5 py-1 text-xs font-medium text-accent-foreground transition-colors hover:bg-accent-hover disabled:opacity-50"
            >
              Verify
            </button>
          ) : (
            <button
              disabled={pending}
              onClick={handleSuspend}
              className="rounded-md border border-red-600/30 px-2.5 py-1 text-xs text-red-600 transition-colors hover:bg-red-600/5 disabled:opacity-50"
            >
              Suspend
            </button>
          )}
          <OverflowMenu>
            <button
              disabled={pending}
              onClick={handleViewAsUser}
              className="block w-full px-3 py-1.5 text-left transition-colors hover:bg-black/[0.03] disabled:opacity-50"
            >
              View as user
            </button>
          </OverflowMenu>
        </div>
        {link && (
          <p className="mt-1.5 max-w-xs break-all text-xs text-foreground/60">
            Open in a private window:{" "}
            <a href={link} className="text-accent underline">
              link
            </a>
          </p>
        )}
      </td>
    </tr>
  );
}
