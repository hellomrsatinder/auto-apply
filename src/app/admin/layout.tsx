import { requireSuperAdmin } from "@/lib/admin/guard";
import { getCurrentUser } from "@/lib/supabase/currentUser";
import { createAdminClient } from "@/lib/supabase/admin";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { ADMIN_NAV, getOtherViews } from "@/components/dashboard/nav";

export const metadata = { title: "Admin" };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireSuperAdmin();
  const { user, role } = await getCurrentUser();
  const supabase = createAdminClient();

  const [{ count: sourcesNeedingAttention }, { count: openReports }, { count: blogInReview }] = await Promise.all([
    supabase.from("sources").select("*", { count: "exact", head: true }).in("status", ["down", "degraded"]),
    supabase.from("reports").select("*", { count: "exact", head: true }).eq("status", "open"),
    supabase.from("blog_posts").select("*", { count: "exact", head: true }).eq("status", "review"),
  ]);

  const nav = ADMIN_NAV.map((item) => {
    if (item.href === "/admin/sources" && sourcesNeedingAttention) {
      return { ...item, badge: sourcesNeedingAttention, badgeColor: "amber" as const };
    }
    if (item.href === "/admin/moderation" && openReports) {
      return { ...item, badge: openReports, badgeColor: "red" as const };
    }
    if (item.href === "/admin/blog" && blogInReview) {
      return { ...item, badge: blogInReview, badgeColor: "accent" as const };
    }
    return item;
  });

  return (
    <DashboardShell nav={nav} otherViews={getOtherViews(role)} user={{ email: user?.email ?? "", role: role ?? "" }}>
      {children}
    </DashboardShell>
  );
}
