import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/supabase/currentUser";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { getDashboardNav } from "@/components/dashboard/nav";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, role } = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard");

  return (
    <DashboardShell nav={getDashboardNav(role)} user={{ email: user.email ?? "", role: role ?? "" }}>
      {children}
    </DashboardShell>
  );
}
