import Link from "next/link";
import CookieSettingsLink from "./CookieSettingsLink";

const SUPPORT_EMAIL = "help@remotelyjobs.example";

const COLUMNS: { heading: string; links: { label: string; href: string }[] }[] = [
  {
    heading: "Product",
    links: [
      { label: "Job matches", href: "/#match" },
      { label: "CV score", href: "/#fix-tailor" },
      { label: "Apply queue", href: "/#apply-queue" },
      { label: "Interview coach", href: "/#interview-coach" },
      { label: "Browser extension", href: "/#apply-queue" },
    ],
  },
  {
    heading: "Jobs",
    links: [
      { label: "All remote jobs", href: "/jobs" },
      { label: "By category", href: "/#fresh-jobs" },
      { label: "By country", href: "/#fresh-jobs" },
      { label: "Worldwide jobs", href: "/jobs" },
      { label: "For employers", href: "/signup" },
    ],
  },
  {
    heading: "Resources",
    links: [
      { label: "Career guides", href: "/blog" },
      { label: "Remote work news", href: "/blog" },
      { label: "Free tools", href: "/#free-tools" },
      { label: "Help center", href: `mailto:${SUPPORT_EMAIL}` },
      { label: "Report a scam", href: `mailto:${SUPPORT_EMAIL}?subject=Reporting%20a%20job` },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="mt-auto bg-sidebar text-sidebar-foreground">
      <div className="mx-auto grid max-w-[1280px] grid-cols-2 gap-8 px-4 py-12 sm:grid-cols-3 sm:px-6 lg:grid-cols-5">
        <div className="col-span-2 sm:col-span-3 lg:col-span-1">
          <Link href="/" className="flex items-center gap-2.5 text-base font-semibold tracking-tight text-white">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 7h16v12H4zM9 7V5h6v2M4 12h16" />
              </svg>
            </span>
            Remote Job Feed
          </Link>
          <p className="mt-3 max-w-xs text-sm">Remote-only roles, matched to your skills.</p>
          <p className="mt-3 text-xs text-sidebar-foreground/70">
            [YOUR COMPANY NAME] · [YOUR BUSINESS ADDRESS]
          </p>
          <Link href={`mailto:${SUPPORT_EMAIL}`} className="mt-1 block text-xs transition-colors hover:text-white">
            {SUPPORT_EMAIL}
          </Link>
        </div>
        {COLUMNS.map((col) => (
          <div key={col.heading}>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-white">{col.heading}</h3>
            <ul className="mt-3 flex flex-col gap-2 text-sm">
              {col.links.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className="transition-colors hover:text-white">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-white">Legal</h3>
          <ul className="mt-3 flex flex-col gap-2 text-sm">
            <li>
              <Link href="/privacy" className="transition-colors hover:text-white">
                Privacy policy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="transition-colors hover:text-white">
                Terms of service
              </Link>
            </li>
            <li>
              <CookieSettingsLink className="transition-colors hover:text-white" />
            </li>
            <li>
              <CookieSettingsLink
                label="Do not sell or share my personal information"
                className="transition-colors hover:text-white"
              />
            </li>
            <li>
              <Link href="/#faq" className="transition-colors hover:text-white">
                How we rank jobs
              </Link>
            </li>
            <li>
              <Link href="/#faq" className="transition-colors hover:text-white">
                Accessibility
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-[1280px] px-4 py-5 text-sm sm:px-6">
          &copy; {new Date().getFullYear()} Remote Job Feed. Remote jobs only.
        </p>
      </div>
    </footer>
  );
}
