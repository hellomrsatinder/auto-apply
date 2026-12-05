import { requireSuperAdmin } from "@/lib/admin/guard";
import { getCurrentUser } from "@/lib/supabase/currentUser";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { ADMIN_NAV, getOtherViews } from "@/components/dashboard/nav";
import { applyAdminNavBadges, getAdminNavBadges } from "@/lib/admin/navBadges";

export const metadata = { title: "Admin" };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireSuperAdmin();
  const { user, role } = await getCurrentUser();

  const badges = await getAdminNavBadges();
  const nav = applyAdminNavBadges(ADMIN_NAV, badges);

  return (
    <DashboardShell nav={nav} otherViews={getOtherViews(role)} user={{ email: user?.email ?? "", role: role ?? "" }}>
      {children}
    </DashboardShell>
  );
}
