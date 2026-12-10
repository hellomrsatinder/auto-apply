import Link from "next/link";
import { COUNTRIES } from "@/lib/eligibility";

export default function CategoryBreakdown({
  categories,
  totalJobs,
}: {
  categories: { id: string; name: string; count: number }[];
  totalJobs: number;
}) {
  if (categories.length === 0) return null;

  const today = new Date().toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <section id="fresh-jobs" className="scroll-mt-20 bg-background px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Fresh remote jobs, every day
            </h2>
            <p className="mt-1 text-xs text-foreground/40">Live counts · updated {today}</p>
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

        <div className="mt-8 flex flex-wrap items-center gap-2">
          <span className="text-sm text-foreground/50">Jobs open to people in</span>
          {COUNTRIES.slice(0, 9).map((country) => (
            <Link
              key={country}
              href={`/jobs?country=${encodeURIComponent(country)}`}
              className="rounded-full border border-black/10 px-3 py-1 text-sm text-foreground/70 transition-colors hover:border-accent/30 hover:text-accent"
            >
              {country}
            </Link>
          ))}
          <Link
            href="/jobs"
            className="rounded-full border border-black/10 px-3 py-1 text-sm text-foreground/70 transition-colors hover:border-accent/30 hover:text-accent"
          >
            Anywhere
          </Link>
        </div>
      </div>
    </section>
  );
}
