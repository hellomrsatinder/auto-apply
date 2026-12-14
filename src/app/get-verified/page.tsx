import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Get verified",
  description: "Preview of how employer verification would work.",
};

const STEPS = [
  {
    title: "Sign up with your work email",
    body: "It would need to match your company's website domain — free email addresses couldn't post jobs.",
  },
  {
    title: "Add company details",
    body: "Legal name, registration number, and country, checked against official registers.",
  },
  {
    title: "Confirm your website",
    body: "Add a DNS record or a file to your site, or we email the address listed on your site.",
  },
  {
    title: "Review",
    body: "Someone checks everything by hand before your badge goes live. We don't have a time estimate yet.",
  },
];

const NEVER_ALLOW = [
  "Charging candidates any fee",
  "Asking for bank or ID details before an offer",
  "Discriminatory requirements (age, gender, nationality where not legally required)",
];

export default function GetVerifiedPage() {
  return (
    <div>
      <div className="border-b border-black/[0.06] bg-white px-4 py-10 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <nav className="mb-4 flex items-center gap-1.5 text-xs text-foreground/50">
            <Link href="/" className="hover:text-accent">
              Home
            </Link>
            <span>›</span>
            <span>Employers</span>
            <span>›</span>
            <span className="text-foreground/70">Get verified</span>
          </nav>
          <span className="inline-block rounded-full bg-accent-soft px-3 py-1 text-xs font-bold text-accent uppercase">
            Preview — not live yet
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight">Get the Verified employer badge</h1>
          <p className="mt-2 max-w-xl text-sm text-foreground/60">
            Show candidates you&apos;re a real company hiring for a real remote role. This page
            previews how self-serve verification could work — today it&apos;s simpler and slower:
            you email us.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <h2 className="text-lg font-bold tracking-tight">How verification would work</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <div key={s.title} className="rounded-xl border border-black/[0.06] bg-white p-4 shadow-sm">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent-soft text-sm font-bold text-accent">
                {i + 1}
              </span>
              <p className="mt-3 font-semibold">{s.title}</p>
              <p className="mt-1 text-sm text-foreground/60">{s.body}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-black/[0.06] bg-white p-5 shadow-sm">
            <h2 className="font-semibold text-foreground">What you get</h2>
            <p className="mt-2 text-sm text-foreground/70">
              A Verified badge on your jobs and company page, so candidates can tell you&apos;re a
              checked company. We&apos;re not promising a ranking boost or faster review yet —
              today sorting is just newest-first or highest salary, the same for everyone. See{" "}
              <Link href="/how-we-rank-jobs" className="text-accent hover:underline">
                how we rank jobs
              </Link>
              .
            </p>
          </div>

          <div className="rounded-2xl border border-black/[0.06] bg-white p-5 shadow-sm">
            <h2 className="font-semibold text-foreground">What we never allow</h2>
            <ul className="mt-2 flex flex-col gap-1.5 text-sm text-foreground/70">
              {NEVER_ALLOW.map((item) => (
                <li key={item}>• {item}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-black/[0.06] bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-success-bg px-2.5 py-1 text-xs font-medium text-success-foreground">
              ✓ Verified employer
            </span>
            <p className="text-sm text-foreground/60">
              This is how the badge appears to candidates. We can remove it any time if we find a
              breach.
            </p>
          </div>
          <a
            href="mailto:help@remotelyjobs.example?subject=Employer%20verification%20request"
            className="shrink-0 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground transition-colors hover:bg-accent-hover"
          >
            Request verification
          </a>
        </div>
      </div>
    </div>
  );
}
