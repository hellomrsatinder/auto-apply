import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/supabase/currentUser";
import { createAdminClient } from "@/lib/supabase/admin";
import { getStripeMode } from "@/lib/stripe";
import EmailConnectionPanel, { type EmailConnectionStatus } from "./EmailConnectionPanel";
import AiKeyPanel, { type UserAiKeyRow } from "./AiKeyPanel";
import BillingPanel, { type BillingStatus } from "./BillingPanel";

export const metadata = { title: "Settings" };

function maskUsername(username: string) {
  const [local, domain] = username.split("@");
  if (!domain) return "••••";
  const visible = local.slice(0, 2);
  return `${visible}${"•".repeat(Math.max(3, local.length - visible.length))}@${domain}`;
}

function maskKey(apiKey: string) {
  return `••••••••${apiKey.slice(-4)}`;
}

export default async function DashboardSettingsPage() {
  const { user, role } = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard/settings");
  if (role !== "job_seeker") redirect("/dashboard");

  const admin = createAdminClient();
  const [{ data: connection }, { data: profile }, { data: subscription }] = await Promise.all([
    admin
      .from("user_email_connections")
      .select("smtp_host, smtp_username, is_verified")
      .eq("job_seeker_id", user.id)
      .maybeSingle(),
    admin.from("profiles").select("auto_apply_enabled").eq("id", user.id).single(),
    admin
      .from("subscriptions")
      .select("plans(requires_own_ai_key, name, price_cents, billing_cycle)")
      .eq("job_seeker_id", user.id)
      .eq("status", "active")
      .maybeSingle(),
  ]);

  const emailStatus: EmailConnectionStatus | null = connection
    ? {
        connected: true,
        maskedUsername: maskUsername(connection.smtp_username),
        host: connection.smtp_host,
        isVerified: connection.is_verified,
      }
    : null;

  // No active subscription = the most restrictive default (BYOK required),
  // same convention used for auto_apply_limit elsewhere.
  const plan = Array.isArray(subscription?.plans) ? subscription.plans[0] : subscription?.plans;
  const requiresOwnAiKey = plan?.requires_own_ai_key ?? true;
  const billing: BillingStatus = plan
    ? { planName: plan.name, priceCents: plan.price_cents, billingCycle: plan.billing_cycle, stripeMode: getStripeMode() }
    : null;

  let aiKeys: UserAiKeyRow[] = [];
  if (requiresOwnAiKey) {
    const { data } = await admin
      .from("user_ai_keys")
      .select("id, provider, api_key, created_at")
      .eq("job_seeker_id", user.id)
      .order("created_at", { ascending: false });
    aiKeys = (data ?? []).map((k) => ({ id: k.id, provider: k.provider, maskedKey: maskKey(k.api_key), createdAt: k.created_at }));
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
      <p className="mt-1 text-sm text-foreground/60">Manage how auto-apply and other account features reach you.</p>

      <div className="mt-5 rounded-xl border border-black/[0.06] bg-white p-5 shadow-sm">
        <BillingPanel billing={billing} />
      </div>

      <div className="mt-5 rounded-xl border border-black/[0.06] bg-white p-5 shadow-sm">
        <EmailConnectionPanel status={emailStatus} autoApplyEnabled={profile?.auto_apply_enabled ?? false} />
      </div>

      {requiresOwnAiKey && (
        <div className="mt-5 rounded-xl border border-black/[0.06] bg-white p-5 shadow-sm">
          <AiKeyPanel keys={aiKeys} />
        </div>
      )}
    </div>
  );
}
