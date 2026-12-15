import Link from "next/link";

// Figures are illustrative placeholders from the home page design, not live counts.
const LOCATIONS: { label: string; country: string | null; count: number }[] = [
  { label: "Anywhere in the world", country: null, count: 9812 },
  { label: "United States", country: "United States", count: 14320 },
  { label: "United Kingdom", country: "United Kingdom", count: 5104 },
  { label: "Europe", country: null, count: 11260 },
  { label: "India", country: "India", count: 4875 },
  { label: "Philippines", country: "Philippines", count: 3940 },
  { label: "Brazil", country: "Brazil", count: 3215 },
  { label: "Canada", country: "Canada", count: 4402 },
  { label: "Latin America", country: null, count: 5630 },
  { label: "Africa", country: "Nigeria", count: 2118 },
];

export default function BrowseByLocation() {
  return (
    <section className="bg-background px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <div className="max-w-xl">
          <span className="text-xs font-semibold tracking-wide text-accent uppercase">
            Browse by location
          </span>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
            Jobs open to people in…
          </h2>
          <p className="mt-2 text-sm text-foreground/60">
            Employers tell us where they can legally hire. Pick where you live.
          </p>
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          {LOCATIONS.map((loc) => (
            <Link
              key={loc.label}
              href={loc.country ? `/jobs?country=${encodeURIComponent(loc.country)}` : "/jobs"}
              className="animate-fade-in-up flex items-center gap-2 rounded-full border border-border bg-white px-4 py-2.5 transition-all hover:-translate-y-0.5 hover:border-accent/30 hover:shadow-md"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-accent">
                <path d="M12 21s7-6.5 7-11.5A7 7 0 0 0 5 9.5C5 14.5 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" />
              </svg>
              <span className="text-sm font-medium text-foreground">{loc.label}</span>
              <span className="text-sm text-foreground/40">{loc.count.toLocaleString()}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
