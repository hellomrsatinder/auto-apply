import { requireJobsManager } from "@/lib/manage/guard";
import { getCurrentUser } from "@/lib/supabase/currentUser";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { getDashboardNav } from "@/components/dashboard/nav";
import { applyAdminNavBadges, getAdminNavBadges } from "@/lib/admin/navBadges";

export const metadata = { title: "Manage jobs" };

export default async function ManageLayout({ children }: { children: React.ReactNode }) {
  await requireJobsManager();
  const { user, role } = await getCurrentUser();

  const badges = await getAdminNavBadges();
  const nav = applyAdminNavBadges(getDashboardNav(role), badges);

  return (
    <DashboardShell nav={nav} user={{ email: user?.email ?? "", role: role ?? "" }}>
      {children}
    </DashboardShell>
  );
}
