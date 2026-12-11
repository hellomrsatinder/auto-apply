import Link from "next/link";
import OnboardingProgress from "@/components/OnboardingProgress";

export const metadata = { title: "Your CV" };

export default function OnboardingCvPage() {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-surface px-4 py-16">
      <div className="animate-fade-in-up w-full max-w-sm rounded-2xl border border-black/[0.06] bg-white p-8 shadow-sm">
        <OnboardingProgress step={3} />
        <span className="inline-block rounded-full bg-accent-soft px-3 py-1 text-xs font-bold text-accent uppercase">
          Preview — not live yet
        </span>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight">Add your CV</h1>
        <p className="mt-2 text-sm text-foreground/60">
          CV upload isn&apos;t wired up yet, so nothing you drop here is saved. Once it ships, this is
          where you&apos;ll upload a CV used for quick apply and tailoring suggestions.
        </p>
        <div className="mt-6 flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-black/15 bg-black/[0.02] px-4 py-10 text-center">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-foreground/30">
            <path d="M12 16V4m0 0 4 4m-4-4-4 4" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <p className="text-sm text-foreground/40">Drag a PDF or DOCX here</p>
          <button
            type="button"
            disabled
            className="mt-1 rounded-full border border-black/10 px-4 py-1.5 text-xs font-medium text-foreground/40"
          >
            Choose file
          </button>
        </div>
        <Link
          href="/onboarding/alerts"
          className="mt-6 block w-full rounded-full bg-accent px-4 py-2.5 text-center text-sm font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover hover:shadow"
        >
          Continue
        </Link>
      </div>
    </div>
  );
}
