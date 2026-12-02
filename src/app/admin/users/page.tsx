import { createAdminClient } from "@/lib/supabase/admin";
import UserRow from "./UserRow";
import type { UserRole } from "@/lib/types";

export const metadata = { title: "Admin · Users" };

export default async function AdminUsersPage() {
  const supabase = createAdminClient();

  const [{ data: authUsers }, { data: profiles }] = await Promise.all([
    supabase.auth.admin.listUsers({ page: 1, perPage: 200 }),
    supabase
      .from("profiles")
      .select("id, role, full_name, is_suspended, suspended_reason, created_at")
      .order("created_at", { ascending: false }),
  ]);

  const emailById = new Map(authUsers?.users.map((u) => [u.id, u.email ?? "—"]) ?? []);

  return (
    <div>
      <h2 className="text-lg font-semibold tracking-tight">Users</h2>
      <p className="mt-1 text-sm text-foreground/60">
        Change roles, suspend accounts (enforced via Supabase Auth bans), or generate a
        one-time impersonation link for support.
      </p>
      <div className="mt-4 overflow-x-auto rounded-xl border border-black/[0.06] bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-black/[0.06] text-foreground/50">
              <th className="px-4 py-3 pr-4 font-medium">User</th>
              <th className="py-3 pr-4 font-medium">Role</th>
              <th className="py-3 pr-4 font-medium">Status</th>
              <th className="py-3 pr-4 font-medium">Support</th>
            </tr>
          </thead>
          <tbody>
            {(profiles ?? []).map((p) => (
              <UserRow
                key={p.id}
                id={p.id}
                email={emailById.get(p.id) ?? "—"}
                fullName={p.full_name}
                role={p.role as UserRole}
                isSuspended={p.is_suspended}
                suspendedReason={p.suspended_reason}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
