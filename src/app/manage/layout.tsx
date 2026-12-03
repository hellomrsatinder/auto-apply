import { requireJobsManager } from "@/lib/manage/guard";
import { getCurrentUser } from "@/lib/supabase/currentUser";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { getDashboardNav } from "@/components/dashboard/nav";

export const metadata = { title: "Manage jobs" };

export default async function ManageLayout({ children }: { children: React.ReactNode }) {
  await requireJobsManager();
  const { user, role } = await getCurrentUser();

  return (
    <DashboardShell nav={getDashboardNav(role)} user={{ email: user?.email ?? "", role: role ?? "" }}>
      {children}
    </DashboardShell>
  );
}
