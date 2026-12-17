import Link from "next/link";
import OnboardingSidebar from "./OnboardingSidebar";

const TOTAL_STEPS = 7;

export default function OnboardingShell({ step, children }: { step: number; children: React.ReactNode }) {
  const progressPct = Math.round((Math.min(step, TOTAL_STEPS) / TOTAL_STEPS) * 100);

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background">
      <header className="border-b border-border bg-white">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-4 px-8 py-3.5">
          <Link href="/" className="flex items-center gap-2.5 text-foreground no-underline">
            <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-accent">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M4 7h16v12H4zM9 7V5h6v2M4 12h16" />
              </svg>
            </span>
            <span className="text-[19px] font-bold">Remote Job Feed</span>
          </Link>
          <div className="flex items-center gap-[18px] text-sm font-medium">
            <Link href="/help" className="text-muted no-underline">
              Need help?
            </Link>
            {step < 8 && (
              <Link href="/dashboard" className="text-accent no-underline">
                Save and finish later
              </Link>
            )}
          </div>
        </div>
        <div aria-hidden="true" className="h-1 bg-border">
          <div className="h-1 bg-accent transition-[width]" style={{ width: `${progressPct}%` }} />
        </div>
      </header>
      <main className="mx-auto flex max-w-[1240px] flex-wrap items-start gap-7 px-8 py-10 pb-16">
        <div className="min-w-0 flex-[1_1_260px]">
          <OnboardingSidebar step={step} />
        </div>
        <section className="flex min-w-0 flex-[999_1_620px] flex-col gap-[26px] rounded-3xl bg-white p-10 text-[15px] text-muted shadow-[0_2px_12px_rgba(64,24,157,0.06)]">
          {children}
        </section>
      </main>
    </div>
  );
}
