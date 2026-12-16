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
      <div className="animate-fade-in-up w-full max-w-sm rounded-2xl border border-black/[0.06] bg-white p-8 shadow-sm">
        <OnboardingProgress step={4} />
        <h1 className="mt-3 text-2xl font-semibold tracking-tight">Get job alerts by email</h1>
        <p className="mt-2 text-sm text-foreground/60">
          We&apos;ll email you when a new remote job matches what you&apos;re looking for. Fine-tune or turn this
          off anytime from your dashboard.
        </p>
        <form action={finishOnboardingWithAlert} className="mt-6">
          <div className="flex gap-2">
            {FREQUENCIES.map((f, i) => (
              <label
                key={f.value}
                className="flex-1 cursor-pointer rounded-full border border-black/10 px-3 py-2 text-center text-sm font-medium text-foreground/40 has-[:checked]:border-accent/30 has-[:checked]:bg-accent-soft has-[:checked]:text-accent"
              >
                <input type="radio" name="frequency" value={f.value} defaultChecked={i === 1} className="sr-only" />
                {f.label}
              </label>
            ))}
          </div>
          <SubmitButton
            pendingText="Saving…"
            className="mt-6 block w-full rounded-full bg-accent px-4 py-2.5 text-center text-sm font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover hover:shadow"
          >
            Finish
          </SubmitButton>
        </form>
      </div>
    </div>
  );
}
