import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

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
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-surface px-4 py-16">
      <div className="animate-fade-in-up w-full max-w-2xl rounded-2xl border border-black/[0.06] bg-white p-8 shadow-sm sm:p-10">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Welcome, {firstName}. Let&apos;s find jobs you can actually take.
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-foreground/60">
          Answer a few quick questions so we can show only remote jobs that fit where you live, what you do and what
          you want to earn.
        </p>

        <ul className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {CHECKLIST.map((item, i) => (
            <li key={item.title} className="flex items-start gap-3 rounded-xl border border-black/[0.06] p-4">
              <span className="flex h-8 w-8 flex-none items-center justify-center rounded-lg bg-accent-soft text-sm font-bold text-accent">
                {i + 1}
              </span>
              <span>
                <span className="block text-sm font-semibold text-foreground">{item.title}</span>
                <span className="mt-0.5 block text-xs leading-relaxed text-foreground/50">{item.detail}</span>
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-7 flex items-start gap-3 rounded-xl bg-surface p-4 text-sm leading-relaxed text-foreground/70">
          <span
            aria-hidden="true"
            className="flex h-6 w-6 flex-none items-center justify-center rounded-md bg-accent-soft text-xs font-bold text-accent"
          >
            i
          </span>
          <span>
            <strong className="text-foreground">Your answers stay private.</strong> Employers only see your profile
            when you apply, unless you choose to let verified employers find you.
          </span>
        </div>

        <div className="mt-7 flex flex-wrap items-center gap-3">
          <Link
            href="/onboarding/role"
            className="rounded-full bg-accent px-7 py-3.5 text-sm font-semibold text-accent-foreground shadow-sm transition-all hover:bg-accent-hover hover:shadow"
          >
            Let&apos;s get started
          </Link>
          <Link href="/dashboard" className="px-2 py-2 text-sm font-semibold text-foreground/50 hover:text-foreground/70">
            Skip, I&apos;ll browse first
          </Link>
        </div>
      </div>
    </div>
  );
}
