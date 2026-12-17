import Link from "next/link";
import LegalSidebar from "@/components/LegalSidebar";
import { getStripeMode } from "@/lib/stripe";

export const metadata = { title: "Terms of service" };

const TOC = [
  "1. The service",
  "2. Accounts",
  "3. Applying to jobs",
  "4. Plans & billing",
  "5. Acceptable use",
  "6. Disclaimer",
  "7. Changes and contact",
];

export default function TermsPage() {
  const stripeMode = getStripeMode();
  return (
    <div>
      <div className="border-b border-black/[0.06] bg-white px-4 py-10 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <nav className="mb-4 flex items-center gap-1.5 text-xs text-foreground/50">
            <Link href="/" className="hover:text-accent">
              Home
            </Link>
            <span>›</span>
            <span>Legal</span>
            <span>›</span>
            <span className="text-foreground/70">Terms of service</span>
          </nav>
          <h1 className="text-3xl font-extrabold tracking-tight">Terms of service</h1>
          <p className="mt-2 max-w-xl text-sm text-foreground/60">
            The rules for using Remotely Jobs, written in plain English.
          </p>
          <p className="mt-3 text-xs text-foreground/40">
            Last updated: December 11, 2026 · Effective: December 11, 2026
          </p>
        </div>
      </div>

      <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 px-4 py-10 sm:px-6 lg:grid-cols-[220px_1fr]">
        <LegalSidebar current="Terms of use" toc={TOC} />

        <div className="prose prose-sm max-w-none rounded-2xl border border-black/[0.06] bg-white p-6 shadow-sm sm:p-8">
          <h2 id="s1">1. The service</h2>
          <p>
            Remotely Jobs is run by Remotejobfeed, registered at Mohali, Punjab 160071, India. The
            site lists fully remote jobs, some posted directly by employers and some aggregated
            from third-party job boards for discovery purposes, with a link back to the original
            listing and credit to its source.
          </p>

          <h2 id="s2">2. Accounts</h2>
          <p>
            You must provide accurate information when creating an account and be at least 16
            years old. You are responsible for keeping your login credentials secure and for
            activity under your account.
          </p>

          <h2 id="s3">3. Applying to jobs</h2>
          <p>
            Quick apply submits your application the moment you click it — it is not a draft you
            confirm later. For jobs that send you to the employer&apos;s own site or email
            instead, clicking through doesn&apos;t submit anything on our end; you apply with them
            directly, and &quot;Mark as applied&quot; only logs that for your own tracking.
          </p>
          <p>
            Auto-apply works differently: when a job matches your profile closely enough, we draft
            a tailored application (and CV, on plans that include it) and put it in your Auto-apply
            queue. Nothing is sent to an employer until you review and approve that specific draft.
            You are responsible for the accuracy of your profile, CV, and any application submitted
            on your behalf, approved or direct. We do not guarantee a response or outcome from any
            employer, and employers can never charge you to apply.
          </p>

          <h2 id="s4">4. Plans &amp; billing</h2>
          <p>
            The Free plan is free forever. Basic, Pro, and Premium are paid, billed monthly in
            advance through Stripe at the price shown on{" "}
            <Link href="/pricing">pricing</Link>, and renew automatically until you cancel.
            {stripeMode === "test" && (
              <> Billing currently runs in Stripe&apos;s test mode — no real card is charged yet.</>
            )}
            {stripeMode === "unconfigured" && (
              <> Stripe billing isn&apos;t turned on for this deploy yet, so subscribing will show
                an error instead of starting checkout.</>
            )}
          </p>
          <p>
            {stripeMode === "unconfigured"
              ? "Once billing is turned on, cancelling or changing plans will work from Settings, which opens Stripe's billing portal — your plan stays active until the end of the billing period you already paid for."
              : "Cancel or change plans any time from Settings, which opens Stripe's billing portal — your plan stays active until the end of the billing period you already paid for."}{" "}
            EU and UK customers can cancel within 14 days of subscribing for a full refund; email{" "}
            <a href="mailto:info@remotejobfeed.com">info@remotejobfeed.com</a> to request one. We
            don&apos;t store your card details — Stripe does. See our{" "}
            <Link href="/privacy">privacy policy</Link> for what we share with Stripe and with the
            AI providers used for CV tailoring and Interview Coach.
          </p>

          <h2 id="s5">5. Acceptable use</h2>
          <p>
            No scraping, spamming employers, posting fraudulent listings, or misrepresenting your
            identity or qualifications.
          </p>

          <h2 id="s6">6. Disclaimer</h2>
          <p>
            Job listings are provided &quot;as is&quot;. We are not a party to any employment
            relationship between you and an employer, and AI-generated CV edits, cover letters,
            and interview feedback are suggestions for you to review, not guarantees of accuracy.
          </p>

          <h2 id="s7">7. Changes and contact</h2>
          <p>
            If we make important changes to these terms, we&apos;ll email account holders and show
            a notice on the site before they take effect. Questions:{" "}
            <a href="mailto:info@remotejobfeed.com">info@remotejobfeed.com</a>.
          </p>

          <div className="not-prose mt-4 rounded-md border border-amber-600/20 bg-amber-50 px-4 py-3 text-xs text-amber-900">
            Have a qualified lawyer review and complete these terms for the countries you operate
            in. This page is not legal advice.
          </div>
        </div>
      </div>
    </div>
  );
}
