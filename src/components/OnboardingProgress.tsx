import Link from "next/link";

const STEPS = [
  "Your work",
  "Where you can work",
  "Pay and job type",
  "Your CV",
  "Your profile",
  "Alerts and privacy",
  "Choose your plan",
];

export default function OnboardingProgress({ step }: { step: 1 | 2 | 3 | 4 | 5 | 6 | 7 }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <ol className="flex flex-wrap items-center gap-1">
        {STEPS.map((label, i) => {
          const n = i + 1;
          const state = n === step ? "current" : n < step ? "done" : "upcoming";
          return (
            <li key={label} className="flex items-center gap-1" title={label}>
              <span
                className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-medium ${
                  state === "done"
                    ? "bg-accent text-accent-foreground"
                    : state === "current"
                      ? "bg-accent/15 text-accent"
                      : "bg-black/5 text-foreground/40"
                }`}
              >
                {state === "done" ? "✓" : n}
              </span>
              {i < STEPS.length - 1 && <span className="h-px w-2.5 bg-black/10" />}
            </li>
          );
        })}
      </ol>
      <Link href="/dashboard" className="text-xs font-medium text-foreground/40 hover:text-foreground/60">
        Skip setup
      </Link>
    </div>
  );
}
