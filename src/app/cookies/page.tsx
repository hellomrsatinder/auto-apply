import Link from "next/link";
import LegalSidebar from "@/components/LegalSidebar";
import CookieSettingsPanel from "@/components/CookieSettingsPanel";

export const metadata = { title: "Cookie policy & settings" };

const TOC = ["1. What cookies are", "2. Cookies we use", "3. Google & ad partners", "4. Browser controls"];

const COOKIE_ROWS: [string, string, string, string, string][] = [
  ["sb-*-auth-token", "Supabase", "Necessary", "Keeps you signed in", "Session, or longer with “Keep me signed in”"],
  ["cookie-consent", "Remotely Jobs (local storage, not a cookie)", "Necessary", "Stores your cookie choice", "Until you clear it"],
  ["__gads, __gpi", "Google AdSense", "Advertising", "Ad delivery and frequency capping", "Set by Google"],
  ["_fbp", "Meta Pixel", "Advertising", "Measures ad performance on Facebook/Instagram, where configured", "Set by Meta"],
];

export default function CookiesPage() {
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
            <span className="text-foreground/70">Cookies</span>
          </nav>
          <h1 className="text-3xl font-extrabold tracking-tight">Cookie policy &amp; settings</h1>
          <p className="mt-2 max-w-xl text-sm text-foreground/60">
            What cookies we use, who sets them, and how to change your choice.
          </p>
          <p className="mt-3 text-xs text-foreground/40">Last updated: December 11, 2026</p>
        </div>
      </div>

      <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 px-4 py-10 sm:px-6 lg:grid-cols-[220px_1fr]">
        <LegalSidebar current="Cookie policy & settings" toc={TOC} />

        <div className="rounded-2xl border border-black/[0.06] bg-white p-6 shadow-sm sm:p-8">
          <CookieSettingsPanel />

          <div className="prose prose-sm mt-8 max-w-none">
            <h2 id="s1">What cookies are</h2>
            <p>
              Cookies are small files a website saves in your browser. We also use similar tools
              such as local storage. Some are needed for the site to work; others help us measure
              and show ads.
            </p>

            <h2 id="s2">Cookies we use</h2>
            <div className="not-prose overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-black/[0.06] text-xs uppercase tracking-wide text-foreground/40">
                    <th className="py-2 pr-4 font-medium">Name</th>
                    <th className="py-2 pr-4 font-medium">Provider</th>
                    <th className="py-2 pr-4 font-medium">Type</th>
                    <th className="py-2 pr-4 font-medium">Purpose</th>
                    <th className="py-2 font-medium">Lasts</th>
                  </tr>
                </thead>
                <tbody>
                  {COOKIE_ROWS.map((row) => (
                    <tr key={row[0]} className="border-b border-black/[0.04] align-top">
                      {row.map((cell, i) => (
                        <td key={i} className={`py-2 pr-4 ${i === 0 ? "font-mono text-xs" : "text-foreground/70"}`}>
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-foreground/50">
              Google&apos;s and Meta&apos;s own cookies change over time and we don&apos;t run an
              automated cookie scanner yet, so treat exact names and durations above as
              approximate — see their own documentation for specifics.
            </p>

            <h2 id="s3">Google and other ad partners</h2>
            <ul>
              <li>
                Third-party vendors, including Google, use cookies to serve ads based on your prior
                visits to this website or other websites.
              </li>
              <li>
                Google&apos;s advertising cookies let Google and its partners show you ads based on
                your visits to our site and other sites.
              </li>
              <li>
                Opt out of personalised ads from Google at{" "}
                <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer">
                  Ads Settings
                </a>
                , or from many vendors at{" "}
                <a href="https://www.aboutads.info" target="_blank" rel="noopener noreferrer">
                  aboutads.info
                </a>{" "}
                or, in the EU,{" "}
                <a href="https://www.youronlinechoices.eu" target="_blank" rel="noopener noreferrer">
                  youronlinechoices.eu
                </a>
                .
              </li>
              <li>
                Read{" "}
                <a
                  href="https://policies.google.com/technologies/partner-sites"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  how Google uses information from sites that use its services
                </a>{" "}
                and{" "}
                <a href="https://www.facebook.com/policy.php" target="_blank" rel="noopener noreferrer">
                  Meta&apos;s Privacy Policy
                </a>
                .
              </li>
            </ul>

            <h2 id="s4">Controlling cookies in your browser</h2>
            <p>
              Most browsers let you block or delete cookies. If you block necessary cookies,
              sign-in and saved jobs won&apos;t work.
            </p>

            <div className="not-prose mt-4 rounded-md border border-amber-600/20 bg-amber-50 px-4 py-3 text-xs text-amber-900">
              Design template. Have a qualified lawyer review and complete this page for the
              countries you operate in before publishing.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
