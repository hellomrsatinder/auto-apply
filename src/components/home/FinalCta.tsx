import Link from "next/link";

export default function FinalCta({ jobCount }: { jobCount: number }) {
  return (
    <section className="bg-accent px-4 py-16 text-white sm:px-6">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Your next remote job starts here
        </h2>
        <p className="mt-3 text-white/75">
          {jobCount > 0
            ? `${jobCount.toLocaleString()} remote jobs are live right now.`
            : "New remote jobs are published regularly."}{" "}
          Filter by skill and apply in one click where it&apos;s supported.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/signup"
            className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-foreground shadow-sm transition-all hover:-translate-y-0.5 hover:bg-white/90 hover:shadow-md"
          >
            Start free
          </Link>
          <Link
            href="/jobs"
            className="rounded-full border border-white/30 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-white/10"
          >
            Browse jobs
          </Link>
        </div>
      </div>
      <p className="mx-auto mt-10 max-w-2xl text-center text-xs text-white/60">
        Remote Job Feed is open to everyone. Employers can&apos;t filter candidates by age, gender,
        race, religion, disability, family status or other protected characteristics. Remote Job
        Feed is a job platform, not an employer or recruitment agency, and doesn&apos;t guarantee
        interviews or job offers.
      </p>
    </section>
  );
}
