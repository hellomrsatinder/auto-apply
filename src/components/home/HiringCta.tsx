import Link from "next/link";

const PERKS = [
  "Your first job post is free",
  "Verified badge after company checks",
  "Applicants ranked by skills, not age or background",
  "Works with your applicant tracking system",
];

export default function HiringCta() {
  return (
    <section className="px-4 py-10 sm:px-6">
      <div className="mx-auto grid max-w-5xl grid-cols-1 overflow-hidden rounded-3xl sm:grid-cols-2">
        <div className="bg-accent px-6 py-10 text-white sm:px-10 sm:py-12">
          <span className="text-xs font-bold tracking-wide text-white/70 uppercase">For employers</span>
          <h2 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
            Hire remote talent from 60+ countries
          </h2>
          <p className="mt-3 text-white/75">
            Reach candidates who can legally work for you, with match scores on every applicant.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href="/signup?as=hiring"
              className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-accent shadow-sm transition-colors hover:bg-white/90"
            >
              Post a job
            </Link>
            <Link
              href="/jobs"
              className="rounded-full border border-white/30 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/10"
            >
              How verification works
            </Link>
          </div>
        </div>
        <div className="flex items-center bg-accent-hover px-6 py-10 text-white sm:px-10 sm:py-12">
          <ul className="flex flex-col gap-4">
            {PERKS.map((p) => (
              <li key={p} className="flex items-center gap-3 text-sm text-white/85">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/15">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                </span>
                {p}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
