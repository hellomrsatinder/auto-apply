"use client";

import { useState, useTransition } from "react";
import { inviteStaffMember } from "./actions";
import type { UserRole } from "@/lib/types";

const STAFF_ROLES: UserRole[] = ["jobs_manager", "blogger", "super_admin"];

export default function InviteStaffForm() {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<UserRole>("jobs_manager");
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover hover:shadow"
      >
        + Invite staff member
      </button>
    );
  }

  return (
    <div className="flex flex-wrap items-end gap-2 rounded-xl border border-black/[0.06] bg-white p-3 shadow-sm">
      <div>
        <label className="block text-xs text-foreground/60">Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="name@example.com"
          className="w-56 rounded-md border border-black/10 bg-white px-2 py-1.5 text-sm transition-colors focus:border-accent focus:outline-none"
        />
      </div>
      <div>
        <label className="block text-xs text-foreground/60">Role</label>
        <select
          value={role}
          onChange={(e) => setRole(e.target.value as UserRole)}
          className="rounded-md border border-black/10 bg-white px-2 py-1.5 text-sm transition-colors focus:border-accent focus:outline-none"
        >
          {STAFF_ROLES.map((r) => (
            <option key={r} value={r}>
              {r.replace(/_/g, " ")}
            </option>
          ))}
        </select>
      </div>
      <button
        disabled={pending || !email}
        onClick={() =>
          startTransition(async () => {
            setError(null);
            try {
              await inviteStaffMember(email, role);
              setSent(true);
              setEmail("");
            } catch (e) {
              setError(e instanceof Error ? e.message : "Could not send invite");
            }
          })
        }
        className="rounded-md bg-accent px-3 py-1.5 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover disabled:opacity-50"
      >
        Send invite
      </button>
      <button
        onClick={() => setOpen(false)}
        className="rounded-md border border-black/10 px-3 py-1.5 text-sm transition-colors hover:bg-black/[0.03]"
      >
        Cancel
      </button>
      {sent && <p className="w-full text-xs text-success-foreground">Invite sent.</p>}
      {error && <p className="w-full text-xs text-danger-foreground">{error}</p>}
    </div>
  );
}
