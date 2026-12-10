import Link from "next/link";

export default function HiringCta() {
  return (
    <section className="bg-accent-soft px-4 py-10 sm:px-6">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-foreground">Hiring remotely?</h2>
          <p className="mt-1 text-sm text-foreground/60">
            Post your open role and reach job seekers who only want remote work.
          </p>
        </div>
        <Link
          href="/signup"
          className="shrink-0 rounded-full bg-sidebar px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-sidebar/90"
        >
          Post a job free
        </Link>
      </div>
    </section>
  );
}
