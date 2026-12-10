import Link from "next/link";
import { COUNTRIES } from "@/lib/eligibility";

export default function JobsHero({
  q,
  country,
}: {
  q?: string;
  country?: string;
}) {
  return (
    <section className="bg-accent px-4 py-12 text-white sm:px-6">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
          Remote jobs you can actually take from where you live
        </h1>
        <p className="mt-2 max-w-xl text-sm text-white/75">
          Every listing shows its region limits up front, so &quot;remote&quot; means remote for
          you. Listings from other sites link back to the original post.
        </p>

        <form
          method="get"
          action="/jobs"
          className="mt-6 flex max-w-2xl flex-col gap-2 rounded-2xl bg-white p-2 shadow-lg sm:flex-row"
        >
          <label className="flex flex-1 items-center gap-2 rounded-xl bg-background px-4 py-3">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--muted)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
              <path d="M11 4a7 7 0 1 1 0 14a7 7 0 0 1 0-14zM21 21l-4.3-4.3" />
            </svg>
            <input
              type="text"
              name="q"
              defaultValue={q}
              placeholder="Job title, skill or company"
              className="w-full min-w-0 bg-transparent text-sm text-foreground outline-none placeholder:text-muted"
            />
          </label>
          <label className="flex shrink-0 items-center gap-2 rounded-xl bg-background px-4 py-3 sm:w-48">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--muted)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
              <circle cx="12" cy="12" r="9" />
              <path d="M3 12h18M12 3a14 14 0 0 1 0 18a14 14 0 0 1 0-18z" />
            </svg>
            <select
              name="country"
              defaultValue={country ?? ""}
              className="w-full min-w-0 bg-transparent text-sm text-foreground outline-none"
            >
              <option value="">I live in...</option>
              {COUNTRIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <button
            type="submit"
            className="shrink-0 rounded-full bg-accent px-6 py-3 text-sm font-medium text-accent-foreground transition-colors hover:bg-accent-hover"
          >
            Search jobs
          </button>
        </form>

        <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-white/60">Popular:</span>
          {["Engineering", "Design", "Customer support", "Marketing", "Data", "Sales"].map((tag) => (
            <Link
              key={tag}
              href={`/jobs?q=${encodeURIComponent(tag)}`}
              className="rounded-full bg-white/10 px-3 py-1 text-white/90 transition-colors hover:bg-white/20"
            >
              {tag}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
