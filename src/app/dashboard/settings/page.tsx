import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/supabase/currentUser";
import { createAdminClient } from "@/lib/supabase/admin";
import EmailConnectionPanel, { type EmailConnectionStatus } from "./EmailConnectionPanel";

export const metadata = { title: "Settings" };

function maskUsername(username: string) {
  const [local, domain] = username.split("@");
  if (!domain) return "••••";
  const visible = local.slice(0, 2);
  return `${visible}${"•".repeat(Math.max(3, local.length - visible.length))}@${domain}`;
}

export default async function DashboardSettingsPage() {
  const { user, role } = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard/settings");
  if (role !== "job_seeker") redirect("/dashboard");

  const admin = createAdminClient();
  const [{ data: connection }, { data: profile }] = await Promise.all([
    admin
      .from("user_email_connections")
      .select("smtp_host, smtp_username, is_verified")
      .eq("job_seeker_id", user.id)
      .maybeSingle(),
    admin.from("profiles").select("auto_apply_enabled").eq("id", user.id).single(),
  ]);

  const emailStatus: EmailConnectionStatus | null = connection
    ? {
        connected: true,
        maskedUsername: maskUsername(connection.smtp_username),
        host: connection.smtp_host,
        isVerified: connection.is_verified,
      }
    : null;

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
      <p className="mt-1 text-sm text-foreground/60">Manage how auto-apply and other account features reach you.</p>

      <div className="mt-5 rounded-xl border border-black/[0.06] bg-white p-5 shadow-sm">
        <EmailConnectionPanel status={emailStatus} autoApplyEnabled={profile?.auto_apply_enabled ?? false} />
      </div>
    </div>
  );
}
