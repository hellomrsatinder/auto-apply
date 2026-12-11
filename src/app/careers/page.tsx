import Link from "next/link";

export const metadata = { title: "Careers" };

export default function CareersPage() {
  return (
    <div>
      <div className="border-b border-black/[0.06] bg-white px-4 py-10 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <nav className="mb-4 flex items-center gap-1.5 text-xs text-foreground/50">
            <Link href="/" className="hover:text-accent">
              Home
            </Link>
            <span>›</span>
            <span>Company</span>
            <span>›</span>
            <span className="text-foreground/70">Careers</span>
          </nav>
          <h1 className="text-3xl font-extrabold tracking-tight">Work at Remotely Jobs</h1>
          <p className="mt-2 max-w-xl text-sm text-foreground/60">
            We&apos;re a small remote team building a job board we&apos;d actually want to use
            ourselves.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <div className="rounded-2xl border border-black/[0.06] bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold tracking-tight">No open roles right now</h2>
          <p className="mt-2 max-w-xl text-sm text-foreground/60">
            We&apos;re not actively hiring at the moment, so there&apos;s nothing to list here
            honestly — not even a placeholder. If that changes, real openings will show up on
            this page, not generic examples.
          </p>
          <p className="mt-3 max-w-xl text-sm text-foreground/60">
            If you&apos;re interested in working with us when something opens up, we&apos;d still
            like to hear from you.
          </p>
          <a
            href="mailto:help@remotelyjobs.example?subject=Interested%20in%20working%20with%20you"
            className="mt-4 inline-block rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground transition-colors hover:bg-accent-hover"
          >
            Get in touch
          </a>
        </div>
      </div>
    </div>
  );
}
