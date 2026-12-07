import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/supabase/currentUser";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { ADMIN_NAV, getOtherViews } from "@/components/dashboard/nav";
import { applyAdminNavBadges, getAdminNavBadges, getSystemAlerts } from "@/lib/admin/navBadges";

export const metadata = { title: "Admin" };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, role } = await getCurrentUser();
  if (!user) redirect("/login?next=/admin");
  if (role !== "super_admin") redirect("/");

  const [badges, systemAlerts] = await Promise.all([getAdminNavBadges(), getSystemAlerts()]);
  const nav = applyAdminNavBadges(ADMIN_NAV, badges);

  return (
    <DashboardShell nav={nav} otherViews={getOtherViews(role)} systemAlerts={systemAlerts} user={{ email: user?.email ?? "", role: role ?? "" }}>
      {children}
    </DashboardShell>
  );
}
