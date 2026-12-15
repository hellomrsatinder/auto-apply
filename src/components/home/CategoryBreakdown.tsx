import Link from "next/link";

export default function CategoryBreakdown({
  categories,
  totalJobs,
}: {
  categories: { id: string; name: string; count: number }[];
  totalJobs: number;
}) {
  if (categories.length === 0) return null;

  return (
    <section id="fresh-jobs" className="scroll-mt-20 bg-background px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-semibold tracking-wide text-accent uppercase">
              Browse by category
            </span>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Find your field
            </h2>
          </div>
          <Link
            href="/jobs"
            className="shrink-0 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-accent-hover"
          >
            Explore all {totalJobs.toLocaleString()} jobs
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/jobs?category=${c.id}`}
              className="animate-fade-in-up flex items-center justify-between rounded-xl border border-black/[0.06] bg-white px-4 py-3 text-sm transition-all hover:-translate-y-0.5 hover:border-accent/30 hover:shadow-md"
            >
              <span className="font-medium text-foreground">{c.name}</span>
              <span className="text-foreground/40">{c.count}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
