import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import OnboardingShell from "@/components/OnboardingShell";

export const metadata = { title: "Welcome" };

const CHECKLIST = [
  { title: "Your work", detail: "The roles you want" },
  { title: "Where you can work", detail: "So we hide jobs you can't take" },
  { title: "Pay and job type", detail: "Your minimum salary" },
  { title: "Your CV", detail: "Upload or build one" },
  { title: "Your profile", detail: "Check what we found" },
  { title: "Alerts and privacy", detail: "You choose what we send" },
  { title: "Choose your plan", detail: "Start free, upgrade anytime" },
];

export default async function OnboardingWelcomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase.from("profiles").select("full_name").eq("id", user.id).single();
  const firstName = profile?.full_name?.trim().split(/\s+/)[0] || "there";

  return (
    <OnboardingShell step={0}>
      <div className="flex flex-col gap-2.5">
        <h1 className="m-0 text-[32px] font-extrabold tracking-[-0.6px] text-foreground">
          Welcome, {firstName}. Let&apos;s find jobs you can actually take.
        </h1>
        <p className="m-0 max-w-[620px] text-base leading-relaxed text-muted">
          Answer a few quick questions so we can show only remote jobs that fit where you live, what you do and what
          you want to earn.
        </p>
      </div>

      <ul className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        {CHECKLIST.map((item, i) => (
          <li key={item.title} className="flex items-start gap-3.5 rounded-[18px] border border-border p-[18px]">
            <span className="flex h-9 w-9 flex-none items-center justify-center rounded-[10px] bg-accent-soft text-sm font-bold text-accent">
              {i + 1}
            </span>
            <span className="flex flex-col gap-0.5">
              <span className="text-[15px] font-semibold text-foreground">{item.title}</span>
              <span className="text-[13px] leading-relaxed text-muted">{item.detail}</span>
            </span>
          </li>
        ))}
      </ul>

      <aside className="flex items-start gap-3 rounded-2xl bg-background p-[18px] text-sm leading-relaxed text-muted">
        <span aria-hidden="true" className="flex h-7 w-7 flex-none items-center justify-center rounded-lg bg-accent-soft text-xs font-bold text-accent">
          i
        </span>
        <span>
          <strong className="text-foreground">Your answers stay private.</strong> Employers only see your profile
          when you apply, unless you choose to let verified employers find you.
        </span>
      </aside>

      <div className="flex flex-wrap items-center gap-3">
        <Link
          href="/onboarding/role"
          className="rounded-xl bg-accent px-7 py-3.5 text-[15px] font-semibold text-accent-foreground no-underline transition-colors hover:bg-accent-hover"
        >
          Let&apos;s get started
        </Link>
        <Link href="/dashboard" className="px-4 py-3 text-[15px] font-semibold text-muted no-underline">
          Skip, I&apos;ll browse first
        </Link>
      </div>
    </OnboardingShell>
  );
}
