import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/supabase/currentUser";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { ADMIN_NAV, getOtherViews } from "@/components/dashboard/nav";
import { applyAdminNavBadges, getAdminNavBadges, getSystemAlerts } from "@/lib/admin/navBadges";

export const metadata = { title: "Admin" };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, role } = await getCurrentUser();
  if (!user) {
    const mwDebug = (await cookies()).get("x-mw-debug")?.value;
    return (
      <pre style={{ padding: 24, whiteSpace: "pre-wrap" }}>
        middleware: {mwDebug ? decodeURIComponent(mwDebug) : "(no x-mw-debug cookie)"}
      </pre>
    );
  }
  if (role !== "super_admin") redirect("/");

  const [badges, systemAlerts] = await Promise.all([getAdminNavBadges(), getSystemAlerts()]);
  const nav = applyAdminNavBadges(ADMIN_NAV, badges);

  return (
    <DashboardShell nav={nav} otherViews={getOtherViews(role)} systemAlerts={systemAlerts} user={{ email: user?.email ?? "", role: role ?? "" }}>
      {children}
    </DashboardShell>
  );
}
