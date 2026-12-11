import Link from "next/link";

const STEPS = ["Your role", "Where you work", "Your CV", "Job alerts"];

export default function OnboardingProgress({ step }: { step: 1 | 2 | 3 | 4 }) {
  return (
    <div className="mb-6 flex items-center justify-between gap-4">
      <ol className="flex items-center gap-2">
        {STEPS.map((label, i) => {
          const n = i + 1;
          const state = n === step ? "current" : n < step ? "done" : "upcoming";
          return (
            <li key={label} className="flex items-center gap-2">
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium ${
                  state === "done"
                    ? "bg-accent text-accent-foreground"
                    : state === "current"
                      ? "bg-accent/15 text-accent"
                      : "bg-black/5 text-foreground/40"
                }`}
              >
                {state === "done" ? "✓" : n}
              </span>
              {i < STEPS.length - 1 && <span className="h-px w-4 bg-black/10" />}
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
