import OnboardingProgress from "@/components/OnboardingProgress";
import SubmitButton from "@/components/SubmitButton";
import { finishOnboardingWithAlert } from "./actions";

export const metadata = { title: "Job alerts" };

const FREQUENCIES = [
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "off", label: "Off" },
];

export default function OnboardingAlertsPage() {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-surface px-4 py-16">
      <div className="animate-fade-in-up w-full max-w-md rounded-2xl border border-black/[0.06] bg-white p-8 shadow-sm">
        <OnboardingProgress step={4} />
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-warning-bg text-warning-foreground">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9Z" />
            <path d="M10.5 21a1.5 1.5 0 0 0 3 0" />
          </svg>
        </div>
        <h1 className="mt-4 text-3xl font-bold tracking-tight">Get job alerts by email</h1>
        <p className="mt-2 text-sm text-foreground/60">
          We&apos;ll email you when a new remote job matches what you&apos;re looking for. Fine-tune or turn this
          off anytime from your dashboard.
        </p>
        <form action={finishOnboardingWithAlert} className="mt-6">
          <div className="flex gap-2">
            {FREQUENCIES.map((f, i) => (
              <label
                key={f.value}
                className="flex-1 cursor-pointer rounded-full border border-black/10 px-3 py-3 text-center text-sm font-medium text-foreground/40 has-[:checked]:border-accent/30 has-[:checked]:bg-accent-soft has-[:checked]:text-accent"
              >
                <input type="radio" name="frequency" value={f.value} defaultChecked={i === 1} className="sr-only" />
                {f.label}
              </label>
            ))}
          </div>
          <SubmitButton
            pendingText="Saving…"
            className="mt-6 block w-full rounded-full bg-accent px-5 py-3 text-center text-sm font-semibold text-accent-foreground shadow-sm transition-all hover:bg-accent-hover hover:shadow"
          >
            Finish
          </SubmitButton>
        </form>
      </div>
    </div>
  );
}
