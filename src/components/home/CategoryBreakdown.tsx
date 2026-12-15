import Link from "next/link";

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  "software engineering": <path d="M8 9l-4 3 4 3M16 9l4 3-4 3M13 6l-2 12" />,
  engineering: <path d="M8 9l-4 3 4 3M16 9l4 3-4 3M13 6l-2 12" />,
  "customer support": <path d="M4 12a8 8 0 0 1 16 0v4a2 2 0 0 1-2 2h-1v-6h3M4 16v-4h3v6H6a2 2 0 0 1-2-2z" />,
  support: <path d="M4 12a8 8 0 0 1 16 0v4a2 2 0 0 1-2 2h-1v-6h3M4 16v-4h3v6H6a2 2 0 0 1-2-2z" />,
  design: <path d="M12 19l7-7 3 3-7 7-3-3zM18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />,
  marketing: <path d="M3 11l18-5v12L3 14v-3zM3 11v3a2 2 0 0 0 2 2h1l2 5h2l-1.5-5" />,
  "data & ai": <path d="M3 3v18h18M7 14l4-4 4 4 4-6" />,
  "data and ai": <path d="M3 3v18h18M7 14l4-4 4 4 4-6" />,
  sales: <path d="M6 6h15l-1.5 9h-12zM6 6l-1-3H2M9 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM18 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2z" />,
  "people & hr": <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />,
  "people and hr": <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />,
  operations: <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM12 8v4l3 3" />,
};

export default function CategoryBreakdown({
  categories,
}: {
  categories: { id: string | null; name: string; count: number }[];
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
            className="group inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-accent"
          >
            All categories
            <span className="transition-transform group-hover:translate-x-0.5">→</span>
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((c) => (
            <Link
              key={c.name}
              href={c.id ? `/jobs?category=${c.id}` : `/jobs?q=${encodeURIComponent(c.name)}`}
              className="animate-fade-in-up flex items-center gap-3 rounded-xl border border-border bg-white px-4 py-3.5 transition-all hover:-translate-y-0.5 hover:border-accent/30 hover:shadow-md"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  {CATEGORY_ICONS[c.name.toLowerCase()] ?? <path d="M4 4h16v16H4z" />}
                </svg>
              </span>
              <div>
                <p className="font-medium text-foreground">{c.name}</p>
                <p className="text-sm text-muted">{c.count.toLocaleString()} jobs</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
