import Link from "next/link";

export default function FinalCta() {
  return (
    <section className="px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-2xl rounded-3xl bg-background px-6 py-12 text-center sm:px-10">
        <h2 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          Your next remote job is already posted
        </h2>
        <p className="mt-3 text-muted">
          Create a free account to see jobs open to your country and get new matches by email.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/signup"
            className="rounded-full bg-accent px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-accent-hover hover:shadow-md"
          >
            Create free account
          </Link>
          <Link
            href="/jobs"
            className="rounded-full border border-border px-6 py-3 text-sm font-medium text-foreground transition-colors hover:bg-white"
          >
            Browse jobs
          </Link>
        </div>
        <p className="mt-4 text-xs text-muted">
          Free for job seekers. Employers can never charge you to apply.
        </p>
      </div>
    </section>
  );
}
