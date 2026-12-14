import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/supabase/currentUser";
import { createClient } from "@/lib/supabase/server";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { getDashboardNav, type SeekerNavBadges } from "@/components/dashboard/nav";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, role } = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard");

  const badges: SeekerNavBadges = {};
  if (role === "job_seeker" || role === "hiring_person") {
    const supabase = await createClient();
    const { count: unreadMessages } = await supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("profile_id", user.id)
      .eq("type", "message")
      .is("read_at", null);
    badges.messages = unreadMessages ?? 0;
  }
  if (role === "job_seeker") {
    const supabase = await createClient();
    const [{ count: unreadNotifications }, { count: appliedCount }, { count: savedCount }] = await Promise.all([
      supabase
        .from("notifications")
        .select("id", { count: "exact", head: true })
        .eq("profile_id", user.id)
        .is("read_at", null),
      supabase.from("applications").select("job_id", { count: "exact", head: true }).eq("job_seeker_id", user.id),
      supabase.from("saved_jobs").select("job_id", { count: "exact", head: true }).eq("job_seeker_id", user.id),
    ]);
    badges.notifications = unreadNotifications ?? 0;
    // Queue badge is an upper bound (saved minus applied, floored at 0) rather
    // than re-running the queue page's full saved-minus-applied join here -
    // good enough for a sidebar count, the queue page itself is exact.
    badges.queue = Math.max((savedCount ?? 0) - (appliedCount ?? 0), 0);
  }

  return (
    <DashboardShell nav={getDashboardNav(role, badges)} user={{ email: user.email ?? "", role: role ?? "" }} theme="light">
      {children}
    </DashboardShell>
  );
}
