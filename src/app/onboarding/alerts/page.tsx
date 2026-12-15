import Link from "next/link";
import OnboardingProgress from "@/components/OnboardingProgress";

export const metadata = { title: "Job alerts" };

const FREQUENCIES = ["Daily", "Weekly", "Off"];

export default function OnboardingAlertsPage() {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-surface px-4 py-16">
      <div className="animate-fade-in-up w-full max-w-sm rounded-2xl border border-black/[0.06] bg-white p-8 shadow-sm">
        <OnboardingProgress step={4} />
        <span className="inline-block rounded-full bg-accent-soft px-3 py-1 text-xs font-bold text-accent uppercase">
          Preview — not live yet
        </span>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight">Get job alerts by email</h1>
        <p className="mt-2 text-sm text-foreground/60">
          We don&apos;t send alert emails yet, so this choice isn&apos;t saved. For now, check back on your
          dashboard for new matches.
        </p>
        <div className="mt-6 flex gap-2">
          {FREQUENCIES.map((f, i) => (
            <button
              key={f}
              type="button"
              disabled
              className={`flex-1 rounded-full border px-3 py-2 text-sm font-medium ${
                i === 1
                  ? "border-accent/30 bg-accent-soft text-accent"
                  : "border-black/10 text-foreground/40"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
        <Link
          href="/dashboard"
          className="mt-6 block w-full rounded-full bg-accent px-4 py-2.5 text-center text-sm font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover hover:shadow"
        >
          Finish
        </Link>
      </div>
    </div>
  );
}
