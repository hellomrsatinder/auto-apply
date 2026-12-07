import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/supabase/currentUser";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { ADMIN_NAV, getOtherViews } from "@/components/dashboard/nav";
import { applyAdminNavBadges, getAdminNavBadges, getSystemAlerts } from "@/lib/admin/navBadges";

export const metadata = { title: "Admin" };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, role } = await getCurrentUser();
  if (!user) {
    // Temporary diagnostic: render what THIS request's own session check
    // saw instead of redirecting, since a separate follow-up request
    // can't tell us what the failing request itself observed.
    const cookieStore = await cookies();
    const sbCookies = cookieStore.getAll().filter((c) => c.name.startsWith("sb-"));
    const mwDebug = cookieStore.get("x-mw-debug")?.value;
    const supabase = await createClient();
    const { error } = await supabase.auth.getUser();
    return (
      <pre style={{ padding: 24, whiteSpace: "pre-wrap" }}>
        {JSON.stringify(
          {
            sbCookieNames: sbCookies.map((c) => c.name),
            sbCookieLengths: sbCookies.map((c) => c.value.length),
            getUserError: error?.message ?? null,
            getUserErrorStatus: error?.status ?? null,
          },
          null,
          2,
        )}
        {"\n\nmiddleware: "}
        {mwDebug ? decodeURIComponent(mwDebug) : "(no x-mw-debug cookie)"}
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
