import Link from "next/link";
import CookieSettingsLink from "@/components/CookieSettingsLink";
import LegalSidebar from "@/components/LegalSidebar";
import { getStripeMode } from "@/lib/stripe";

export const metadata = { title: "Privacy policy" };

const TOC = [
  "1. Who we are",
  "2. What we collect",
  "3. How we use it, and why we're allowed to",
  "4. Who we share it with",
  "5. Advertising, cookies and third-party vendors",
  "6. Your rights",
  "7. Recruiters we contacted",
  "8. How long we keep data",
  "9. International transfers and security",
  "10. Age limit",
  "11. Changes and contact",
];

export default function PrivacyPage() {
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
            <span className="text-foreground/70">Privacy policy</span>
          </nav>
          <h1 className="text-3xl font-extrabold tracking-tight">Privacy policy</h1>
          <p className="mt-2 max-w-xl text-sm text-foreground/60">
            How Remotely Jobs collects, uses and protects your information, and the choices you
            have. Written in plain English.
          </p>
          <p className="mt-3 text-xs text-foreground/40">
            Last updated: December 11, 2026 · Effective: December 11, 2026
          </p>
        </div>
      </div>

      <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 px-4 py-10 sm:px-6 lg:grid-cols-[220px_1fr]">
        <LegalSidebar current="Privacy policy" toc={TOC} />

        <div className="prose prose-sm max-w-none rounded-2xl border border-black/[0.06] bg-white p-6 shadow-sm sm:p-8">
          <div className="not-prose rounded-xl bg-accent-soft p-5">
            <p className="font-semibold text-foreground">The short version</p>
            <ul className="mt-2 flex flex-col gap-1.5 text-sm text-foreground">
              <li>We use your details to show you remote jobs you can take and to help you apply.</li>
              <li>
                Employers only see your info if you apply to their job, through their own employer
                dashboard — we don&apos;t email it to them automatically yet.
              </li>
              <li>We never sell your CV or profile. Ads on free pages are personalized only if you agree.</li>
              <li>
                You can ask to see, correct, or delete your data by emailing us at any time — doing
                this yourself from your account isn&apos;t built yet.
              </li>
            </ul>
          </div>

          <h2 id="s1">1. Who we are</h2>
          <p>
            Remotely Jobs is run by Remotejobfeed, registered at Mohali, Punjab 160071, India. We
            are the data controller for the information described here. Contact our privacy team
            at{" "}
            <a href="mailto:info@remotejobfeed.com">info@remotejobfeed.com</a>.
          </p>

          <h2 id="s2">2. What we collect</h2>
          <div className="not-prose overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-black/[0.06] text-xs uppercase tracking-wide text-foreground/40">
                  <th className="py-2 pr-4 font-medium">Type</th>
                  <th className="py-2 pr-4 font-medium">Examples</th>
                  <th className="py-2 font-medium">Where it comes from</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["Account", "Name, email, password, country you live in", "You"],
                  ["Profile & CV", "Headline, location, CV file", "You"],
                  ["Applications", "Jobs you apply to, application status", "You and employers"],
                  ["Usage", "Pages viewed, searches, device and browser, approximate location from IP", "Your device, cookies"],
                  ["Payment", "Plan, billing cycle, and that a subscription exists. Your card details go straight to our payment processor, Stripe — we never see or store them.", "You, via Stripe"],
                  ["Employer accounts", "Company details, job posts", "Employers"],
                  ["Business contacts", "Name, job title, work email for companies we invite to post jobs", "Data providers"],
                ].map(([type, ex, from]) => (
                  <tr key={type} className="border-b border-black/[0.04]">
                    <td className="py-2 pr-4 font-medium">{type}</td>
                    <td className="py-2 pr-4 text-foreground/70">{ex}</td>
                    <td className="py-2 text-foreground/70">{from}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-foreground/50">
            {stripeMode === "live"
              ? "Paid plans are billed through Stripe."
              : stripeMode === "test"
                ? "Paid plans run through Stripe in test mode right now — no real card is charged yet, but the same data handling applies once it's live."
                : "Stripe billing isn't turned on for this deploy yet, so no payment data is collected or shared today — this section describes how it will work once it is."}
          </p>
          <p>
            We never ask for your age, gender, race, religion or other sensitive details, and we
            ask you not to include them in your CV.
          </p>

          <h2 id="s3">3. How we use it, and why we&apos;re allowed to</h2>
          <div className="not-prose overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-black/[0.06] text-xs uppercase tracking-wide text-foreground/40">
                  <th className="py-2 pr-4 font-medium">Purpose</th>
                  <th className="py-2 font-medium">Legal basis (GDPR / UK GDPR)</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["Run your account, show jobs, and track applications you submit", "Contract"],
                  ["Send job alert and application emails you've signed up for", "Consent (unsubscribe any time)"],
                  ["Bill a paid plan and send receipts, through Stripe", "Contract"],
                  ["Detect scams, fake jobs and abuse", "Legitimate interests"],
                  ["Personalised ads and ad measurement", "Consent where required"],
                  ["Tax, accounting and legal requests, if they apply", "Legal obligation"],
                ].map(([purpose, basis]) => (
                  <tr key={purpose} className="border-b border-black/[0.04]">
                    <td className="py-2 pr-4 text-foreground/70">{purpose}</td>
                    <td className="py-2 font-medium">{basis}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            CV scoring, CV tailoring, and interview practice are live features: we send your CV
            text, the job description, and (for Interview Coach) a transcript of your spoken
            practice answer to an AI provider (Anthropic or OpenAI) to generate a result, which we
            show you to review before you use it anywhere. On plans that don&apos;t include AI in
            the price, this runs on an API key you add yourself in Settings, and only you can see
            or use that key.
          </p>

          <h2 id="s4">4. Who we share it with</h2>
          <ul>
            <li>
              <strong>Employers</strong>, only when you apply to their job. They see it through
              their own employer dashboard — we don&apos;t currently email your application to them
              automatically. For jobs that send you to the employer&apos;s own site or email
              instead, you&apos;re applying with them directly, not through us.
            </li>
            <li>
              <strong>Stripe</strong>, our payment processor, if you subscribe to a paid plan —
              they handle your card details directly; we only ever see your plan, billing cycle,
              and subscription status.
            </li>
            <li>
              <strong>Anthropic or OpenAI</strong>, only the specific text needed to generate a CV
              edit, cover letter, or interview feedback when you use those tools — not your full
              profile or application history.
            </li>
            <li>
              <strong>Service providers</strong> who host our site, store our data, and help with
              support, under contracts that limit how they use your data.
            </li>
            <li>
              <strong>Advertising and analytics partners</strong>, as described in section 5, and
              only as your cookie choice allows.
            </li>
            <li>
              <strong>Authorities</strong>, when the law requires it or to protect people from
              fraud and harm.
            </li>
          </ul>
          <p>
            We don&apos;t sell your CV or profile. Some laws treat personalised advertising as
            &quot;selling&quot; or &quot;sharing&quot;; you can opt out of that any time with{" "}
            <CookieSettingsLink label='"Do not sell or share"' className="text-accent hover:underline" /> in
            the sidebar or footer.
          </p>

          <h2 id="s5">5. Advertising, cookies and third-party vendors</h2>
          <p>
            Free pages show ads once you accept cookies. Pages inside your account, application
            forms, and messages never do. Third-party vendors, including Google, use cookies to
            serve ads based on your visits to this and other sites — only after you accept cookies
            on our banner. Where it&apos;s configured, we also use the Meta Pixel to measure how our
            own ads on Facebook and Instagram perform, only with your consent.
          </p>
          <p>
            See the full list of cookies we use, how to opt out, and change your choice any time on
            our <Link href="/cookies">cookie policy &amp; settings</Link> page.
          </p>

          <h2 id="s6">6. Your rights</h2>
          <p>
            Depending on where you live, you can ask to see, correct, download or delete your
            data, object to or restrict how we use it, withdraw consent, and opt out of targeted
            advertising. Self-serve tools to do most of this yourself in your account are planned
            but not built yet — email{" "}
            <a href="mailto:info@remotejobfeed.com">info@remotejobfeed.com</a> and we&apos;ll
            handle it. We aim to reply within one month (GDPR) or 45 days (California), and we
            won&apos;t treat you differently for using your rights. You can also complain to your
            local data protection authority.
          </p>

          <h2 id="s7">7. Recruiters we contacted</h2>
          <p>
            To find companies to invite to post jobs, and sometimes to show a contact email on a
            job listing so you can apply directly, we look up business contact details (name, job
            title, work email) using data providers. We use them only for that. Reply &quot;remove&quot;
            to any outreach message, or email us, to have your details deleted.
          </p>

          <h2 id="s8">8. How long we keep data</h2>
          <p className="text-xs text-foreground/50">
            These are our retention targets. Automated enforcement for all of them isn&apos;t fully
            built yet — until it is, a deletion request to us is handled by hand.
          </p>
          <ul>
            <li>Applications and CVs sent to employers: 12 months after the job closes</li>
            <li>Inactive accounts: 24 months without sign-in, after an email warning</li>
            <li>Business contact details: 90 days</li>
            <li>Cookie consent records: 12 months, then we ask again</li>
          </ul>

          <h2 id="s9">9. International transfers and security</h2>
          <p>
            We&apos;re a remote company and some providers are outside your country. Where
            required, we rely on approved safeguards such as Standard Contractual Clauses for data
            leaving the EEA or UK. We encrypt data in transit and at rest.
          </p>

          <h2 id="s10">10. Age limit</h2>
          <p>
            You must be at least 16 to create an account. We don&apos;t knowingly collect personal
            data from anyone younger, and accounts for under-18s get non-personalised ads only.
          </p>

          <h2 id="s11">11. Changes and contact</h2>
          <p>
            If we make important changes, we&apos;ll email account holders and show a notice on
            the site before they take effect. Questions:{" "}
            <a href="mailto:info@remotejobfeed.com">info@remotejobfeed.com</a>.
          </p>

          <div className="not-prose mt-4 rounded-md border border-amber-600/20 bg-amber-50 px-4 py-3 text-xs text-amber-900">
            Design template. Have a qualified lawyer review and complete this policy for the
            countries you operate in before publishing. It is not legal advice.
          </div>
        </div>
      </div>
    </div>
  );
}
