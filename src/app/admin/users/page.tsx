import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin";
import UserRow from "./UserRow";
import InviteStaffForm from "./InviteStaffForm";
import type { UserRole } from "@/lib/types";

export const metadata = { title: "Admin · Users" };

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; role?: string }>;
}) {
  const params = await searchParams;
  const supabase = createAdminClient();

  const [{ data: authUsers }, { data: profiles }, { data: companies }, { data: auditLog }] = await Promise.all([
    supabase.auth.admin.listUsers({ page: 1, perPage: 500 }),
    supabase
      .from("profiles")
      .select("id, role, full_name, company_id, is_suspended, suspended_reason, created_at")
      .order("created_at", { ascending: false }),
    supabase.from("companies").select("id, verification_status"),
    supabase
      .from("admin_audit_log")
      .select("id, action, target_type, detail, created_at, profiles(full_name)")
      .order("created_at", { ascending: false })
      .limit(8),
  ]);

  const emailById = new Map(authUsers?.users.map((u) => [u.id, u.email ?? "—"]) ?? []);
  const authById = new Map(authUsers?.users.map((u) => [u.id, u]) ?? []);
  const companyVerificationById = new Map((companies ?? []).map((c) => [c.id, c.verification_status]));

  let rows = (profiles ?? []).map((p) => {
    const auth = authById.get(p.id);
    return {
      id: p.id,
      email: emailById.get(p.id) ?? "—",
      fullName: p.full_name,
      role: p.role as UserRole,
      isSuspended: p.is_suspended,
      suspendedReason: p.suspended_reason,
      createdAt: p.created_at,
      lastActive: auth?.last_sign_in_at ?? null,
      emailConfirmed: !!auth?.email_confirmed_at,
      companyVerification: p.company_id ? (companyVerificationById.get(p.company_id) ?? "unverified") : null,
    };
  });

  if (params.role) rows = rows.filter((r) => r.role === params.role);
  if (params.status === "suspended") rows = rows.filter((r) => r.isSuspended);
  if (params.status === "active") rows = rows.filter((r) => !r.isSuspended);
  if (params.q) {
    const q = params.q.toLowerCase();
    rows = rows.filter((r) => r.email.toLowerCase().includes(q) || (r.fullName ?? "").toLowerCase().includes(q));
  }

  const jobSeekerCount = (profiles ?? []).filter((p) => p.role === "job_seeker").length;
  const hiringPersonCount = (profiles ?? []).filter((p) => p.role === "hiring_person").length;
  const staffCount = (profiles ?? []).filter((p) => ["jobs_manager", "blogger", "super_admin"].includes(p.role)).length;
  const needVerificationCount = rows.filter((r) => !r.emailConfirmed || r.companyVerification === "pending").length;

  const PERMISSIONS: { label: string; roles: UserRole[] }[] = [
    { label: "Manage users & roles", roles: ["super_admin"] },
    { label: "View revenue & billing", roles: ["super_admin"] },
    { label: "Approve, edit & expire jobs", roles: ["super_admin", "jobs_manager"] },
    { label: "Merge duplicate jobs", roles: ["super_admin", "jobs_manager"] },
    { label: "Handle reports & moderation", roles: ["super_admin"] },
    { label: "Write & publish blog guides", roles: ["super_admin"] },
    { label: "Apply to jobs", roles: ["job_seeker"] },
  ];
  const ALL_ROLES: UserRole[] = ["super_admin", "jobs_manager", "blogger", "hiring_person", "job_seeker"];

  return (
    <div>
      <p className="text-sm text-foreground/50">Overview / Users &amp; roles</p>
      <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">Users &amp; roles</h1>
        <div className="flex gap-2">
          <a
            href="/admin/users/export"
            className="rounded-md border border-black/10 bg-white px-4 py-2 text-sm font-medium transition-colors hover:bg-black/[0.03]"
          >
            Export CSV
          </a>
          <InviteStaffForm />
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
        <div className="rounded-xl bg-accent p-4 text-white shadow-sm">
          <p className="text-2xl font-semibold tracking-tight">{profiles?.length ?? 0}</p>
          <p className="text-sm text-white/80">All accounts</p>
        </div>
        <div className="rounded-xl border border-black/[0.06] bg-white p-4 shadow-sm">
          <p className="text-2xl font-semibold tracking-tight">{jobSeekerCount}</p>
          <p className="text-sm text-foreground/60">Job seekers</p>
        </div>
        <div className="rounded-xl border border-black/[0.06] bg-white p-4 shadow-sm">
          <p className="text-2xl font-semibold tracking-tight">{hiringPersonCount}</p>
          <p className="text-sm text-foreground/60">Hiring persons</p>
        </div>
        <div className="rounded-xl border border-black/[0.06] bg-white p-4 shadow-sm">
          <p className="text-2xl font-semibold tracking-tight">{staffCount}</p>
          <p className="text-sm text-foreground/60">Staff</p>
        </div>
        <div className="rounded-xl bg-warning-bg p-4 shadow-sm">
          <p className="text-2xl font-semibold tracking-tight text-warning-foreground">{needVerificationCount}</p>
          <p className="text-sm text-warning-foreground">Need verification</p>
        </div>
      </div>

      <form method="get" className="mt-5 flex flex-wrap items-end gap-3 rounded-xl border border-black/[0.06] bg-white p-4 shadow-sm">
        <div className="flex-1">
          <label className="mb-1 block text-xs font-medium text-foreground/50">Search</label>
          <input
            type="text"
            name="q"
            defaultValue={params.q}
            placeholder="Name or email"
            className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-foreground/50">Role</label>
          <select name="role" defaultValue={params.role ?? ""} className="rounded-md border border-black/10 bg-white px-3 py-2 text-sm focus:border-accent focus:outline-none">
            <option value="">Any role</option>
            {ALL_ROLES.map((r) => (
              <option key={r} value={r}>
                {r.replace(/_/g, " ")}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-foreground/50">Status</label>
          <select name="status" defaultValue={params.status ?? ""} className="rounded-md border border-black/10 bg-white px-3 py-2 text-sm focus:border-accent focus:outline-none">
            <option value="">Any status</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>
        <button type="submit" className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover">
          Filter
        </button>
      </form>

      <div className="mt-4 overflow-x-auto rounded-xl border border-black/[0.06] bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-black/[0.06] text-xs uppercase tracking-wide text-foreground/40">
              <th className="px-4 py-3 pr-4 font-medium">User</th>
              <th className="py-3 pr-4 font-medium">Role</th>
              <th className="py-3 pr-4 font-medium">Verification</th>
              <th className="py-3 pr-4 font-medium">Status</th>
              <th className="py-3 pr-4 font-medium">Joined</th>
              <th className="py-3 pr-4 font-medium">Last active</th>
              <th className="py-3 pr-4 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <UserRow key={r.id} {...r} />
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-foreground/60">
                  No users match those filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-[1fr_320px]">
        <div className="overflow-x-auto rounded-xl border border-black/[0.06] bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold tracking-tight">What each role can do</h2>
          <p className="mt-1 text-sm text-foreground/60">
            Reflects the access checks enforced in code today. Hiring person and blogger
            dashboards are not built yet.
          </p>
          <table className="mt-4 w-full text-left text-sm">
            <thead>
              <tr className="text-xs uppercase tracking-wide text-foreground/40">
                <th className="py-2 pr-4 font-medium">Permission</th>
                {ALL_ROLES.map((r) => (
                  <th key={r} className="py-2 pr-4 text-center font-medium capitalize">
                    {r.replace(/_/g, " ")}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PERMISSIONS.map((p) => (
                <tr key={p.label} className="border-t border-black/[0.04]">
                  <td className="py-2.5 pr-4">{p.label}</td>
                  {ALL_ROLES.map((r) => (
                    <td key={r} className="py-2.5 pr-4 text-center">
                      {p.roles.includes(r) ? <span className="text-success-foreground">✓</span> : <span className="text-foreground/20">—</span>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="rounded-xl border border-black/[0.06] bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold tracking-tight">Staff activity log</h2>
          <p className="mt-1 text-sm text-foreground/60">Every role change, suspension and invite is recorded here.</p>
          <ul className="mt-4 space-y-3 text-sm">
            {(auditLog ?? []).map((entry) => {
              const admin = Array.isArray(entry.profiles) ? entry.profiles[0] : entry.profiles;
              return (
                <li key={entry.id} className="border-t border-black/[0.04] pt-3 first:border-t-0 first:pt-0">
                  <p>
                    <span className="font-medium">{admin?.full_name ?? "An admin"}</span>{" "}
                    <span className="text-foreground/70">{entry.action.replace(/_/g, " ")}</span>
                  </p>
                  <p className="text-xs text-foreground/40">{new Date(entry.created_at).toLocaleString()}</p>
                </li>
              );
            })}
            {(auditLog ?? []).length === 0 && <p className="text-foreground/60">No activity logged yet.</p>}
          </ul>
        </div>
      </div>

      <p className="mt-4 text-xs text-foreground/40">
        <Link href="/admin" className="hover:text-accent hover:underline">
          ← Back to overview
        </Link>
      </p>
    </div>
  );
}
