import Link from "next/link";

const STEPS = [
  { title: "Welcome", href: "/onboarding" },
  { title: "Your work", href: "/onboarding/role" },
  { title: "Where you can work", href: "/onboarding/location" },
  { title: "Pay and job type", href: "/onboarding/pay" },
  { title: "Your CV", href: "/onboarding/cv" },
  { title: "Check your profile", href: "/onboarding/profile" },
  { title: "Alerts and privacy", href: "/onboarding/alerts" },
  { title: "Choose your plan", href: "/onboarding/plan" },
  { title: "All set", href: "/onboarding/done" },
];

export default function OnboardingSidebar({ step }: { step: number }) {
  return (
    <nav
      aria-label="Onboarding steps"
      className="flex flex-col gap-1 rounded-[20px] bg-white p-[22px] shadow-[0_2px_12px_rgba(64,24,157,0.06)]"
    >
      <span className="pb-2.5 text-xs font-semibold tracking-[0.8px] text-muted-2 uppercase">Set up your profile</span>
      <ol className="flex flex-col">
        {STEPS.map((s, i) => {
          const done = i < step;
          const current = i === step;
          const last = i === STEPS.length - 1;
          return (
            <li key={s.href} aria-current={current ? "step" : undefined} className="flex items-stretch gap-3">
              <div className="flex flex-none basis-7 flex-col items-center">
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-full border-2 text-xs font-bold box-border ${
                    done
                      ? "border-transparent bg-accent text-accent-foreground"
                      : current
                        ? "border-accent bg-white text-accent"
                        : "border-transparent bg-background text-muted-2"
                  }`}
                >
                  {done ? "✓" : i + 1}
                </span>
                {!last && <span className={`w-0.5 min-h-[18px] flex-1 ${done ? "bg-accent" : "bg-border"}`} />}
              </div>
              <Link
                href={s.href}
                className={`flex flex-col gap-0.5 py-1 pb-[18px] no-underline ${
                  current ? "font-semibold text-accent" : done ? "font-medium text-foreground" : "font-medium text-muted"
                }`}
              >
                <span className="text-sm">{s.title}</span>
                <span className="text-xs text-muted-2">{done ? "Done" : current ? "In progress" : ""}</span>
              </Link>
            </li>
          );
        })}
      </ol>
      <span className="border-t border-border pt-3.5 text-xs leading-relaxed text-muted">
        About 4 minutes. You can change any answer later in Settings.
      </span>
    </nav>
  );
}
