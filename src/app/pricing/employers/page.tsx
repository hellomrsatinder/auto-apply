import type { Metadata } from "next";
import Link from "next/link";
import EmployerPricingCards from "@/components/EmployerPricingCards";

export const metadata: Metadata = {
  title: "Pricing for employers",
  description: "Preview pricing for posting remote jobs.",
};

const INFO_CARDS = [
  {
    icon: "M10 3v14M7 6.5c0-1.4 1.3-2.5 3-2.5s3 1.1 3 2.5-1.3 2.5-3 2.5-3 1.1-3 2.5 1.3 2.5 3 2.5 3-1.1 3-2.5",
    title: "Salary range shown when you give one",
    body: "We don't require it today — only about 6 in 10 active jobs have a range right now. Jobs with one tend to get more applies, and some places require it by law.",
  },
  {
    icon: "M10 2l2.2 4.5 5 .7-3.6 3.5.8 5-4.4-2.3-4.4 2.3.8-5-3.6-3.5 5-.7z",
    title: "Sponsored is always labelled",
    body: "Featured posts get a \"Sponsored\" tag. Today that's something we set directly, not a self-serve paid boost.",
  },
  {
    icon: "M4 10l4 4 8-8",
    title: "Verified badge",
    body: "Pass our company checks to show a Verified badge. This isn't self-serve yet — email us if you'd like to be considered.",
  },
];

const FAQS = [
  {
    q: "Can I post a job for free?",
    a: "Posting isn't self-serve yet at all, free or paid — email us and we'll get your job listed by hand. The Starter tier above is what we're designing toward, not something you can sign up for today.",
  },
  {
    q: "What can't I post?",
    a: "Anything that charges candidates, commission-only roles dressed up as jobs, or listings that don't hold up to a basic scam check. We do list hybrid and onsite roles too — every job is tagged remote, hybrid, or onsite so job seekers know what they're looking at.",
  },
  {
    q: "Can I get a refund?",
    a: "Nothing above is purchasable yet, so there's nothing to refund today. Once billing exists, we'd cover this properly here.",
  },
];

export default function EmployerPricingPage() {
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
            <span className="text-foreground/70">Pricing</span>
          </nav>
          <span className="inline-block rounded-full bg-accent-soft px-3 py-1 text-xs font-bold text-accent uppercase">
            Preview — not live yet
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight">Hire remote talent, worldwide</h1>
          <p className="mt-2 max-w-xl text-sm text-foreground/60">
            This is a preview of the pricing we&apos;re designing for employers. Candidates always
            apply for free, and nothing below can actually be purchased yet.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <EmployerPricingCards />

        <p className="mt-4 text-xs text-foreground/40">
          Prices shown are design samples, not live rates. Posting a job today happens by{" "}
          <Link href="/contact" className="text-accent hover:underline">
            contacting us
          </Link>
          , not by checkout.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {INFO_CARDS.map((c) => (
            <div key={c.title} className="rounded-xl border border-black/[0.06] bg-white p-4 shadow-sm">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent-soft text-accent">
                <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d={c.icon} />
                </svg>
              </span>
              <p className="mt-3 font-semibold">{c.title}</p>
              <p className="mt-1 text-sm text-foreground/60">{c.body}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 rounded-2xl border border-black/[0.06] bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold tracking-tight">Questions</h2>
          <div className="mt-2 flex flex-col divide-y divide-black/[0.04]">
            {FAQS.map((f) => (
              <div key={f.q} className="py-3">
                <p className="font-semibold">{f.q}</p>
                <p className="mt-1 text-sm text-foreground/60">{f.a}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="mt-4 text-sm text-foreground/50">
          Looking to apply instead?{" "}
          <Link href="/jobs" className="text-accent hover:underline">
            Browse remote jobs
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
