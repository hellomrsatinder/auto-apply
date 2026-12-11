import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import JobAlertsBanner from "@/components/JobAlertsBanner";

export const metadata: Metadata = {
  title: "About us",
  description: "Why Remotely Jobs exists and what we stand for.",
};

export const revalidate = 60;

const PRINCIPLES = [
  {
    icon: "M4 10l4 4 8-8",
    title: "Really remote, or it's gone",
    body: "Every job is tagged remote, hybrid, or onsite before it's shown. If it isn't fully remote, we don't list it as one.",
  },
  {
    icon: "M10 3v14M7 6.5c0-1.4 1.3-2.5 3-2.5s3 1.1 3 2.5-1.3 2.5-3 2.5-3 1.1-3 2.5 1.3 2.5 3 2.5 3-1.1 3-2.5",
    title: "Pay shown when we have it",
    body: "When an employer gives us a salary range, we show it up front. We're working on getting more of them to.",
  },
  {
    icon: "M10 2a1 1 0 0 1 1 1v1h3a1 1 0 1 1 0 2h-.6l-1.2 9.6A2 2 0 0 1 10.2 17H9.8a2 2 0 0 1-2-1.4L6.6 6H6a1 1 0 1 1 0-2h3V3a1 1 0 0 1 1-1z",
    title: "Never pay to apply",
    body: "Job seekers use this site for free. If an employer ever asks you for money to apply or get hired, report it — that's a scam, not us.",
  },
  {
    icon: "M10 2l2.2 4.5 5 .7-3.6 3.5.8 5-4.4-2.3-4.4 2.3.8-5-3.6-3.5 5-.7z",
    title: "You stay in control",
    body: "AI tools shown around the site are design previews today, not live scoring. Either way, nothing is ever sent to an employer without you clicking apply yourself.",
  },
];

export default async function AboutPage() {
  const supabase = await createClient();
  const [{ count: activeJobsCount }, jobsRes] = await Promise.all([
    supabase.from("jobs").select("id", { count: "exact", head: true }).eq("status", "active"),
    supabase.from("jobs").select("company_id").eq("status", "active").not("company_id", "is", null).limit(5000),
  ]);
  const companiesHiringCount = new Set((jobsRes.data ?? []).map((j) => j.company_id)).size;

  const stats = [
    { value: String(activeJobsCount ?? 0), label: "live remote jobs right now" },
    { value: String(companiesHiringCount), label: "companies with an open role" },
    { value: "Reviewed", label: "every job, before it goes live" },
    { value: "Free", label: "always, for job seekers" },
  ];

  return (
    <div>
      <div className="border-b border-black/[0.06] bg-white px-4 py-10 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <nav className="mb-4 flex items-center gap-1.5 text-xs text-foreground/50">
            <Link href="/" className="hover:text-accent">
              Home
            </Link>
            <span>›</span>
            <span>Company</span>
            <span>›</span>
            <span className="text-foreground/70">About us</span>
          </nav>
          <h1 className="text-3xl font-extrabold tracking-tight">Every job here is really remote</h1>
          <p className="mt-2 max-w-xl text-sm text-foreground/60">
            Remotely Jobs helps people anywhere find fully remote jobs they can actually take, with
            honest pay where it&apos;s available and no pay-to-apply scams.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="rounded-xl border border-black/[0.06] bg-white p-4 shadow-sm">
              <p className="text-2xl font-bold tracking-tight text-accent">{s.value}</p>
              <p className="mt-1 text-sm text-foreground/60">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
          <div className="rounded-2xl border border-black/[0.06] bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold tracking-tight">Our story</h2>
            <p className="mt-3 text-sm text-foreground/70">
              We built this as a job board that checks every listing, tells you up front whether
              you can apply from where you live, and shows the pay when the employer gives it to
              us — instead of making you find out after a final interview.
            </p>
            <p className="mt-3 text-sm text-foreground/70">[Add your company&apos;s founding story here.]</p>
          </div>

          <div className="flex flex-col justify-center rounded-2xl bg-accent p-6 text-white shadow-sm">
            <p className="text-xs font-semibold tracking-wide text-white/70 uppercase">Our mission</p>
            <p className="mt-2 text-xl font-bold leading-snug">
              Make remote work open to anyone with the skills, wherever they live.
            </p>
          </div>
        </div>

        <h2 className="mt-8 text-lg font-bold tracking-tight">What we stand for</h2>
        <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PRINCIPLES.map((p) => (
            <div key={p.title} className="rounded-xl border border-black/[0.06] bg-white p-4 shadow-sm">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent-soft text-accent">
                <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d={p.icon} />
                </svg>
              </span>
              <p className="mt-3 font-semibold">{p.title}</p>
              <p className="mt-1 text-sm text-foreground/60">{p.body}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 rounded-2xl border border-black/[0.06] bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold tracking-tight">The team</h2>
          <p className="mt-2 text-sm text-foreground/60">[Add real team photos and bios here before launch.]</p>
        </div>

        <div className="mt-6 rounded-2xl border border-black/[0.06] bg-white p-6 shadow-sm">
          <p className="text-sm text-foreground/60">
            [YOUR COMPANY NAME] · Registered in [COUNTRY], company number [NUMBER] · [REGISTERED
            ADDRESS] · VAT [NUMBER]
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <a
              href="mailto:help@remotelyjobs.example"
              className="rounded-full bg-accent px-4 py-2 text-sm font-medium text-accent-foreground transition-colors hover:bg-accent-hover"
            >
              Contact us
            </a>
            <a
              href="mailto:help@remotelyjobs.example?subject=Press%20inquiry"
              className="rounded-full border border-black/10 px-4 py-2 text-sm font-medium transition-colors hover:bg-black/[0.03]"
            >
              Press
            </a>
            <a
              href="mailto:help@remotelyjobs.example?subject=Interested%20in%20working%20with%20you"
              className="rounded-full border border-black/10 px-4 py-2 text-sm font-medium transition-colors hover:bg-black/[0.03]"
            >
              Work with us
            </a>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 pb-10 sm:px-6">
        <JobAlertsBanner />
      </div>
    </div>
  );
}
