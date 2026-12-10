export const metadata = { title: "Privacy policy" };

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10 prose prose-sm sm:px-6">
      <h1>Privacy policy</h1>
      <p>
        <em>
          Placeholder policy - replace with a reviewed policy before launch.
          This covers the minimum sections required for Google AdSense and
          general GDPR/CCPA compliance; it is not legal advice.
        </em>
      </p>

      <h2>Information we collect</h2>
      <p>
        Account details you provide (name, email, resume, skills), job
        applications you submit through the site, and standard technical
        data (IP address, browser, pages visited).
      </p>

      <h2 id="cookies">Cookies and advertising</h2>
      <p>
        We use essential cookies to run this site (keeping you logged in, remembering your
        cookie choice). These load regardless of your choice below, since the site can&apos;t
        function without them.
      </p>
      <p>
        With your consent only, we and our ad partners — currently Google (AdSense) and, when
        configured, Meta (Facebook/Instagram) — use cookies and similar technology to show ads
        and measure their performance, including based on your visits to this and other
        websites. No advertising or measurement script runs until you click &quot;Accept
        all&quot; on the cookie banner; choosing &quot;Reject all&quot; keeps them off.
      </p>
      <p>
        You can change your choice at any time from the &quot;Cookie settings&quot; link in the
        footer, which clears your saved choice and shows the banner again. You can also opt out
        of personalized advertising directly with{" "}
        <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer">
          Google Ads Settings
        </a>{" "}
        and{" "}
        <a href="https://www.facebook.com/adpreferences/ad_settings" target="_blank" rel="noopener noreferrer">
          Meta Ad Preferences
        </a>
        .
      </p>

      <h2>How we use your data</h2>
      <p>
        To operate the job board (matching you to jobs, submitting
        applications on your behalf when you opt into auto-apply, and
        account/notification emails). We do not sell your personal data. If
        you are in California, our footer&apos;s &quot;Do not sell or share my
        personal information&quot; link is the same consent control described
        above under Cookies and advertising.
      </p>

      <h2>Third parties</h2>
      <p>
        We use Supabase for data storage and authentication, Vercel for
        hosting, and (only after you accept cookies) Google AdSense and,
        where configured, Meta for advertising. Job listings may be
        sourced from third-party job boards and link out to their original
        posting or the employer&apos;s own site.
      </p>

      <h2>Your rights</h2>
      <p>
        You can request access to, correction of, or deletion of your
        personal data by contacting us. You can delete your account from
        your dashboard at any time.
      </p>

      <h2>Children&apos;s privacy</h2>
      <p>
        This site is intended for adults seeking employment and is not directed at children.
        We don&apos;t knowingly collect personal data from anyone under 16.
      </p>

      <h2>Contact</h2>
      <p>Questions about this policy: contact the site owner.</p>
    </div>
  );
}
