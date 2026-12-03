import { requireSuperAdmin } from "@/lib/admin/guard";
import { getCurrentUser } from "@/lib/supabase/currentUser";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { getDashboardNav } from "@/components/dashboard/nav";

export const metadata = { title: "Admin" };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireSuperAdmin();
  const { user, role } = await getCurrentUser();

  return (
    <DashboardShell nav={getDashboardNav(role)} user={{ email: user?.email ?? "", role: role ?? "" }}>
      {children}
    </DashboardShell>
  );
}
