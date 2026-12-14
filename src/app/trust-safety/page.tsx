import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import LegalSidebar from "@/components/LegalSidebar";
import ReportJobForm from "@/components/ReportJobForm";

export const metadata: Metadata = { title: "Trust & safety" };
export const revalidate = 60;

const TOC = ["1. How we check jobs", "2. Red flags of a fake remote job", "3. Report a job", "4. For employers"];

const CHECK_STEPS = [
  {
    title: "Review before it's live",
    body: "Every job starts as pending review. It only becomes visible once it's checked and tagged remote, hybrid, or onsite.",
  },
  {
    title: "Region shown up front",
    body: "We show which countries or time zones a job is open to, so you don't find out you're not eligible after applying.",
  },
  {
    title: "Reports get reviewed",
    body: "Anyone can report a listing. Reported or flagged jobs and companies get pulled from view while we look at them.",
  },
  {
    title: "Daily freshness",
    body: "Jobs are re-checked once a day. If a job disappears from its source for 3 checks in a row, we mark it expired and pull it down.",
  },
];

const RED_FLAGS = [
  "Asking you to pay for training, equipment or a \"starter kit\"",
  "Interviews only by chat app (Telegram, WhatsApp) with no video call",
  "A job offer without any interview",
  "Requests for bank details, ID or passport before a signed offer",
  "Pay that's far above normal for very little work",
  "Email from a free address that doesn't match the company",
];

export default async function TrustSafetyPage() {
  const supabase = await createClient();
  const admin = createAdminClient();
  const [{ count: activeJobsCount }, { count: expiredJobsCount }] = await Promise.all([
    supabase.from("jobs").select("id", { count: "exact", head: true }).eq("status", "active"),
    admin.from("jobs").select("id", { count: "exact", head: true }).eq("status", "expired"),
  ]);

  const stats = [
    { value: String(activeJobsCount ?? 0), label: "jobs live right now, re-checked daily" },
    { value: String(expiredJobsCount ?? 0), label: "stale or filled jobs removed so far" },
    { value: "0", label: "fees charged to candidates, ever" },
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
            <span className="text-foreground/70">Trust & safety</span>
          </nav>
          <h1 className="text-3xl font-extrabold tracking-tight">Trust &amp; safety</h1>
          <p className="mt-2 max-w-xl text-sm text-foreground/60">
            How we check every remote job, the warning signs of a fake offer, and how to report
            one.
          </p>
          <p className="mt-3 text-xs text-foreground/40">Last updated: December 11, 2026</p>
        </div>
      </div>

      <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 px-4 py-10 sm:px-6 lg:grid-cols-[220px_1fr]">
        <LegalSidebar current="Trust & safety" toc={TOC} />

        <div className="flex flex-col gap-6">
          <div id="s1" className="rounded-2xl border border-black/[0.06] bg-white p-6 shadow-sm">
            <h2 id="before-live" className="text-lg font-bold tracking-tight">How we check jobs</h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {CHECK_STEPS.map((s, i) => (
                <div key={s.title} className="rounded-xl border border-black/[0.06] p-4">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-accent-soft text-sm font-semibold text-accent">
                    {i + 1}
                  </span>
                  <p className="mt-2 font-semibold">{s.title}</p>
                  <p className="mt-1 text-sm text-foreground/60">{s.body}</p>
                </div>
              ))}
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {stats.map((s) => (
                <div key={s.label} className="rounded-xl bg-background p-4">
                  <p className="text-xl font-bold text-accent">{s.value}</p>
                  <p className="mt-1 text-sm text-foreground/60">{s.label}</p>
                </div>
              ))}
            </div>
            <p className="mt-2 text-xs text-foreground/50">
              We don&apos;t yet track rejection rates or how fast a reported scam gets removed, so
              we&apos;re not showing numbers we can&apos;t back up for those.
            </p>
          </div>

          <div id="s2" className="rounded-2xl border border-black/[0.06] bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold tracking-tight">Red flags of a fake remote job</h2>
            <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {RED_FLAGS.map((flag) => (
                <li key={flag} className="flex items-start gap-2 text-sm text-foreground/70">
                  <span className="mt-0.5 shrink-0 text-danger-foreground">✕</span>
                  {flag}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm text-foreground/60">
              Read the full{" "}
              <Link href="/blog/how-to-spot-a-fake-remote-job-offer" className="text-accent hover:underline">
                guide on spotting fake remote job offers
              </Link>
              , or try the{" "}
              <Link href="/free-tools#scam-checker" className="text-accent hover:underline">
                job scam checker
              </Link>{" "}
              on a message you&apos;ve received.
            </p>
          </div>

          <div id="s3" className="rounded-2xl border border-black/[0.06] bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold tracking-tight">Report a job</h2>
            <p className="mt-1 text-sm text-foreground/60">
              Tell us what happened. This opens an email to us with your report filled in —
              nothing is sent automatically.
            </p>
            <div className="mt-3">
              <ReportJobForm />
            </div>
          </div>

          <div id="s4" className="rounded-2xl border border-black/[0.06] bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold tracking-tight">For employers</h2>
            <p className="mt-1 text-sm text-foreground/60">
              Posting isn&apos;t self-serve yet — <Link href="/contact" className="text-accent hover:underline">reach out</Link> and
              we&apos;ll get you set up. Company verification isn&apos;t self-serve either — see{" "}
              <Link href="/get-verified" className="text-accent hover:underline">
                how to get the Verified badge
              </Link>
              . We can remove any listing or account for abuse, and candidates are never charged a
              fee to apply.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
