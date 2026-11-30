export const metadata = { title: "Privacy policy" };

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10 prose prose-sm dark:prose-invert">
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

      <h2>Cookies and advertising</h2>
      <p>
        We use cookies for essential site functionality. With your consent,
        we and third-party vendors, including Google, use cookies to serve
        ads based on your prior visits to this and other websites. You can
        opt out of personalized advertising by visiting{" "}
        <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer">
          Google Ads Settings
        </a>
        , or by declining the cookie banner on this site.
      </p>

      <h2>How we use your data</h2>
      <p>
        To operate the job board (matching you to jobs, submitting
        applications on your behalf when you opt into auto-apply, and
        account/notification emails). We do not sell your personal data.
      </p>

      <h2>Third parties</h2>
      <p>
        We use Supabase for data storage and authentication, Vercel for
        hosting, and Google AdSense for advertising. Job listings may be
        sourced from third-party job boards and link out to their original
        posting or the employer&apos;s own site.
      </p>

      <h2>Your rights</h2>
      <p>
        You can request access to, correction of, or deletion of your
        personal data by contacting us. You can delete your account from
        your dashboard at any time.
      </p>

      <h2>Contact</h2>
      <p>Questions about this policy: contact the site owner.</p>
    </div>
  );
}
