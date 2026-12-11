import Link from "next/link";

export const metadata = { title: "Trust & safety" };

export default function TrustSafetyPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10 prose prose-sm sm:px-6">
      <h1>Trust &amp; safety</h1>
      <p>What we actually do today to keep listings real, not a promise of a dedicated team.</p>

      <h2>Before a job goes live</h2>
      <p>
        Every listing starts as &quot;pending review&quot; and only becomes visible once it&apos;s
        checked and tagged remote, hybrid, or onsite. Listings that get reported or flagged are
        pulled from view.
      </p>

      <h2>Reporting a job</h2>
      <p>
        If something looks wrong, use{" "}
        <a href="mailto:help@remotelyjobs.example?subject=Reporting%20a%20job">Report a scam</a> from
        any job page or the footer. We read every report.
      </p>

      <h2>Company verification</h2>
      <p>
        Companies can carry a &quot;Verified&quot; badge once we&apos;ve confirmed who they are.
        That process isn&apos;t self-serve yet, so today almost no company carries the badge — its
        absence isn&apos;t itself a warning sign.
      </p>

      <h2>Spotting scams yourself</h2>
      <p>
        We can&apos;t catch everything, so read our{" "}
        <Link href="/blog/how-to-spot-a-fake-remote-job-offer">
          guide on spotting fake remote job offers
        </Link>{" "}
        and try the{" "}
        <Link href="/free-tools#scam-checker">job scam checker</Link>.
      </p>
    </div>
  );
}
