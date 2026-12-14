import Link from "next/link";
import CookieSettingsLink from "./CookieSettingsLink";
import { createClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/blogContent";

const SUPPORT_EMAIL = "help@remotelyjobs.example";

const TRUST_BADGES = [
  {
    title: "Every job checked",
    detail: "Reviewed before it goes live",
    icon: "M4 10l4 4 8-8",
  },
  {
    title: "Region on every job",
    detail: "See where you're allowed to work from",
    icon: "M10 2C6.5 2 4 4.7 4 8c0 4.5 6 10 6 10s6-5.5 6-10c0-3.3-2.5-6-6-6zM10 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
  },
  {
    title: "No fees for job seekers",
    detail: "Never pay to apply or get hired",
    icon: "M10 3v14M7 6.5c0-1.4 1.3-2.5 3-2.5s3 1.1 3 2.5-1.3 2.5-3 2.5-3 1.1-3 2.5 1.3 2.5 3 2.5 3-1.1 3-2.5",
  },
  {
    title: "Your data, your choice",
    detail: "Control cookies anytime, email us to delete it",
    icon: "M5 9V6a5 5 0 0 1 10 0v3M4 9h12v9H4z",
  },
];

const JOBS_OPEN_TO = [
  { label: "Anywhere (worldwide)", href: "/jobs" },
  { label: "United States", href: "/jobs?country=United+States" },
  { label: "India", href: "/jobs?country=India" },
  { label: "Brazil", href: "/jobs?country=Brazil" },
  { label: "Philippines", href: "/jobs?country=Philippines" },
];

const COLUMNS: { heading: string; links: { label: string; href: string }[] }[] = [
  {
    heading: "Job seekers",
    links: [
      { label: "Browse remote jobs", href: "/jobs" },
      { label: "Companies", href: "/companies" },
      { label: "Top-paying jobs", href: "/jobs?sort=salary" },
      { label: "Job matches", href: "/#match" },
      { label: "CV builder", href: "/free-tools#cv-score" },
      { label: "Interview coach", href: "/free-tools#interview" },
      { label: "Job alerts", href: "/jobs" },
      { label: "Pricing", href: "/pricing" },
    ],
  },
  {
    heading: "Employers",
    links: [
      { label: "Post a job", href: "/signup?as=hiring" },
      { label: "Pricing for employers", href: "/pricing/employers" },
      { label: "Get verified", href: "/get-verified" },
      { label: "Hiring remotely guide", href: "/blog/the-guide-to-hiring-remotely" },
      { label: "Employer help", href: "/contact" },
    ],
  },
  {
    heading: "Jobs",
    links: [{ label: "All remote jobs", href: "/jobs" }],
  },
  {
    heading: "Jobs open to",
    links: JOBS_OPEN_TO,
  },
  {
    heading: "Resources",
    links: [
      { label: "Career guides", href: "/blog" },
      { label: "Remote work news", href: "/blog" },
      { label: "Salary insights", href: "/salaries" },
      { label: "Free tools", href: "/free-tools" },
      { label: "Help center", href: "/help" },
      { label: "Report a scam", href: `mailto:${SUPPORT_EMAIL}?subject=Reporting%20a%20job` },
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "About us", href: "/about" },
      { label: "Contact", href: "/contact" },
      { label: "How we check jobs", href: "/trust-safety#before-live" },
      { label: "Trust & safety", href: "/trust-safety" },
      { label: "Careers", href: "/careers" },
      { label: "Press", href: "/press" },
    ],
  },
];

export default async function Footer() {
  const supabase = await createClient();
  const { data: categories } = await supabase.from("job_categories").select("id, name").order("name");

  return (
    <footer className="mt-auto bg-sidebar text-sidebar-foreground">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-4 py-12 sm:grid-cols-3 sm:px-6 lg:grid-cols-6">
        <div className="col-span-2 sm:col-span-3 lg:col-span-1">
          <Link href="/" className="flex items-center gap-2.5 text-base font-semibold tracking-tight text-white">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 7h16v12H4zM9 7V5h6v2M4 12h16" />
              </svg>
            </span>
            Remotely Jobs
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
            <h3 className="text-xs font-semibold uppercase tracking-wide text-white">
              {col.heading === "Jobs" ? "Jobs by category" : col.heading}
            </h3>
            <ul className="mt-3 flex flex-col gap-2 text-sm">
              {col.links.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className="transition-colors hover:text-white">
                    {l.label}
                  </Link>
                </li>
              ))}
              {col.heading === "Jobs" &&
                (categories ?? []).map((c) => (
                  <li key={c.id}>
                    <Link href={`/jobs/category/${slugify(c.name)}`} className="transition-colors hover:text-white">
                      {c.name}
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
              <Link href="/do-not-sell-or-share" className="transition-colors hover:text-white">
                Do not sell or share my personal information
              </Link>
            </li>
            <li>
              <Link href="/how-we-rank-jobs" className="transition-colors hover:text-white">
                How we rank jobs
              </Link>
            </li>
            <li>
              <Link href="/accessibility" className="transition-colors hover:text-white">
                Accessibility
              </Link>
            </li>
            <li>
              <Link href="/sitemap" className="transition-colors hover:text-white">
                Sitemap
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <ul className="mx-auto grid max-w-6xl grid-cols-1 gap-4 px-4 py-6 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
          {TRUST_BADGES.map((badge) => (
            <li key={badge.title} className="flex items-start gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-accent-soft">
                <svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d={badge.icon} />
                </svg>
              </span>
              <span>
                <span className="block text-sm font-semibold text-white">{badge.title}</span>
                <span className="block text-xs text-sidebar-foreground/70">{badge.detail}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-6xl px-4 py-5 text-sm sm:px-6">
          &copy; {new Date().getFullYear()} Remotely Jobs. Remote jobs only.
        </p>
        <p className="mx-auto max-w-6xl px-4 pb-5 text-xs text-sidebar-foreground/50 sm:px-6">
          Remotely Jobs is a job platform, not an employer or recruitment agency, and doesn&apos;t
          guarantee interviews or offers. Jobs from partner feeds link back to the original
          posting. Sponsored listings are always labelled — today they&apos;re set by us directly,
          not purchased. Salaries shown are the ranges employers posted. Company names appear as
          job sources and don&apos;t imply endorsement.
        </p>
      </div>
    </footer>
  );
}
