import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import OnboardingProgress from "@/components/OnboardingProgress";
import SubmitButton from "@/components/SubmitButton";
import { ChipGroup, CheckboxRow } from "@/components/OnboardingChips";
import { saveAlertsAndPrivacy } from "./actions";

export const metadata = { title: "Alerts and privacy" };

const FREQUENCIES = [
  { value: "daily", label: "Daily" },
  { value: "twice_weekly", label: "Twice a week" },
  { value: "weekly", label: "Weekly" },
  { value: "off", label: "Don't email me" },
];

export default async function OnboardingAlertsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [{ data: alert }, { data: prefRows }] = await Promise.all([
    supabase
      .from("job_alerts")
      .select("frequency, is_active")
      .eq("job_seeker_id", user.id)
      .eq("name", "All new jobs")
      .maybeSingle(),
    supabase
      .from("notification_preferences")
      .select("event_type, in_app, email")
      .eq("profile_id", user.id)
      .in("event_type", ["job_alert", "weekly_digest", "career_tips", "partner_offers"]),
  ]);

  const prefs = Object.fromEntries((prefRows ?? []).map((p) => [p.event_type, p]));
  const frequencyValue = alert && alert.is_active === false ? "off" : (alert?.frequency ?? "daily");

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-surface px-4 py-16">
      <div className="animate-fade-in-up w-full max-w-md rounded-2xl border border-black/[0.06] bg-white p-8 shadow-sm">
        <OnboardingProgress step={6} />
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-warning-bg text-warning-foreground">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9Z" />
            <path d="M10.5 21a1.5 1.5 0 0 0 3 0" />
          </svg>
        </div>
        <h1 className="mt-4 text-3xl font-bold tracking-tight">Alerts and privacy</h1>
        <p className="mt-2 text-sm text-foreground/60">Choose what we send you. Only job alerts are on to start.</p>
        <form action={saveAlertsAndPrivacy} className="mt-6 flex flex-col gap-5">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-foreground/50">How often should we email you new matches?</label>
            <ChipGroup name="frequency" options={FREQUENCIES} defaultValue={frequencyValue} />
          </div>
          <div className="flex flex-col gap-2">
            <CheckboxRow
              name="app_notifications"
              label="App notifications"
              caption="Instant in-app alerts when an employer replies."
              defaultChecked={prefs.job_alert?.in_app ?? true}
            />
            <CheckboxRow
              name="weekly_digest"
              label="Weekly top-paying jobs"
              caption="A Monday digest of the highest-paying new roles."
              defaultChecked={prefs.weekly_digest?.email ?? false}
            />
            <CheckboxRow
              name="career_tips"
              label="Career tips and guides"
              caption="About twice a month - optional."
              defaultChecked={prefs.career_tips?.email ?? false}
            />
            <CheckboxRow
              name="partner_offers"
              label="Offers from partners"
              caption="Off unless you turn it on."
              defaultChecked={prefs.partner_offers?.email ?? false}
            />
          </div>
          <Link href="/cookies" className="text-sm font-medium text-accent hover:underline">
            Cookie settings
          </Link>
          <SubmitButton
            pendingText="Saving…"
            className="mt-1 block w-full rounded-full bg-accent px-5 py-3 text-center text-sm font-semibold text-accent-foreground shadow-sm transition-all hover:bg-accent-hover hover:shadow"
          >
            Continue
          </SubmitButton>
        </form>
        <Link
          href="/onboarding/plan"
          className="mt-4 block text-center text-sm font-medium text-foreground/40 hover:text-foreground/60"
        >
          Skip this step
        </Link>
      </div>
    </div>
  );
}
