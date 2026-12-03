import { NextResponse } from "next/server";
import { requireSuperAdmin } from "@/lib/admin/guard";
import { createAdminClient } from "@/lib/supabase/admin";

function csvCell(value: string) {
  if (/[",\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
  return value;
}

export async function GET() {
  await requireSuperAdmin();
  const supabase = createAdminClient();

  const [{ data: authUsers }, { data: profiles }] = await Promise.all([
    supabase.auth.admin.listUsers({ page: 1, perPage: 1000 }),
    supabase.from("profiles").select("id, role, full_name, is_suspended, created_at").order("created_at", { ascending: false }),
  ]);

  const emailById = new Map(authUsers?.users.map((u) => [u.id, u.email ?? ""]) ?? []);

  const header = ["Name", "Email", "Role", "Status", "Joined"];
  const rows = (profiles ?? []).map((p) => [
    p.full_name ?? "",
    emailById.get(p.id) ?? "",
    p.role,
    p.is_suspended ? "Suspended" : "Active",
    new Date(p.created_at).toISOString().slice(0, 10),
  ]);

  const csv = [header, ...rows].map((row) => row.map(csvCell).join(",")).join("\n");

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": `attachment; filename="users-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
