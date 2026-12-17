import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import OnboardingShell from "@/components/OnboardingShell";
import SubmitButton from "@/components/SubmitButton";
import { ChipGroup, ToggleRow } from "@/components/OnboardingChips";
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
    <OnboardingShell step={6}>
      <div className="flex flex-col gap-2.5">
        <span className="text-[13px] font-semibold text-accent">Step 6 of 7</span>
        <h1 className="m-0 text-[32px] font-extrabold tracking-[-0.6px] text-foreground">Alerts and privacy</h1>
        <p className="m-0 max-w-[620px] text-base leading-relaxed text-muted">
          Choose what we send you. Only job alerts are on to start.
        </p>
      </div>

      <form action={saveAlertsAndPrivacy} className="flex flex-col gap-[26px]">
        <div className="flex flex-col gap-2.5">
          <span className="text-[15px] font-semibold text-foreground">How often should we email you new matches?</span>
          <ChipGroup name="frequency" options={FREQUENCIES} defaultValue={frequencyValue} />
        </div>

        <div className="flex flex-col gap-2.5">
          <ToggleRow
            name="app_notifications"
            label="App notifications"
            caption="Instant alerts in the app when a great match is posted or an employer replies."
            defaultChecked={prefs.job_alert?.in_app ?? true}
          />
          <ToggleRow
            name="weekly_digest"
            label="Weekly top-paying jobs"
            caption="One email on Mondays with the best-paid jobs open to you."
            defaultChecked={prefs.weekly_digest?.email ?? false}
          />
          <ToggleRow
            name="career_tips"
            label="Career tips and guides"
            caption="About twice a month. Optional."
            defaultChecked={prefs.career_tips?.email ?? false}
          />
          <ToggleRow
            name="partner_offers"
            label="Offers from partners"
            caption="Courses and tools from partners. Off unless you turn it on."
            defaultChecked={prefs.partner_offers?.email ?? false}
          />
        </div>

        <aside className="flex items-start gap-3 rounded-2xl bg-background p-[18px] text-sm leading-relaxed text-muted">
          <span aria-hidden="true" className="flex h-7 w-7 flex-none items-center justify-center rounded-lg bg-accent-soft text-xs font-bold text-accent">
            i
          </span>
          <span>
            <strong className="text-foreground">You&apos;re in control.</strong> Every email has a one-click
            unsubscribe, and you can change these any time in Settings → Notifications. We never sell your email
            address.
          </span>
        </aside>

        <Link href="/cookies" className="text-sm font-medium text-accent hover:underline">
          Cookie settings
        </Link>

        <div className="mt-1 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-[22px]">
          <Link
            href="/onboarding/profile"
            className="rounded-xl border border-input-border bg-white px-[21px] py-3 text-[15px] font-semibold text-foreground no-underline"
          >
            Back
          </Link>
          <div className="flex items-center gap-2">
            <Link href="/onboarding/plan" className="px-4 py-3 text-[15px] font-semibold text-muted no-underline">
              Skip for now
            </Link>
            <SubmitButton
              pendingText="Saving…"
              className="rounded-xl bg-accent px-[22px] py-3.5 text-[15px] font-semibold text-accent-foreground transition-colors hover:bg-accent-hover"
            >
              Continue
            </SubmitButton>
          </div>
        </div>
      </form>
    </OnboardingShell>
  );
}
