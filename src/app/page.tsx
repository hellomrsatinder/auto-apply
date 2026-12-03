import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import JobCard from "@/components/JobCard";
import AdSlot from "@/components/AdSlot";
import type { Job } from "@/lib/types";

export const revalidate = 60;

export default async function Home() {
  const supabase = await createClient();
  const { data: jobs } = await supabase
    .from("jobs")
    .select("*")
    .eq("status", "active")
    .order("posted_at", { ascending: false })
    .limit(10);

  return (
    <div>
      <section className="relative overflow-hidden bg-accent px-4 py-16 text-white sm:py-20">
        <div
          aria-hidden
          className="animate-blob pointer-events-none absolute -top-24 left-1/2 h-72 w-[36rem] -translate-x-1/2 rounded-full bg-white/10 blur-3xl"
        />
        <div className="relative mx-auto max-w-2xl text-center">
          <span className="animate-fade-in-up inline-block rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/80">
            Remote-only, always
          </span>
          <h1
            style={{ animationDelay: "80ms" }}
            className="animate-fade-in-up mt-5 text-4xl font-semibold tracking-tight text-balance sm:text-5xl"
          >
            Remote jobs only.
            <br />
            No office, no commute.
          </h1>
          <p
            style={{ animationDelay: "160ms" }}
            className="animate-fade-in-up mx-auto mt-5 max-w-xl text-base text-white/75"
          >
            Browse fully remote roles matched to your skills and apply in one
            click.
          </p>
          <form
            style={{ animationDelay: "240ms" }}
            action="/jobs"
            className="animate-fade-in-up mx-auto mt-8 flex max-w-lg flex-col gap-2 rounded-2xl bg-white p-2 shadow-lg sm:flex-row"
          >
            <label className="flex flex-1 items-center gap-2 rounded-xl bg-background px-4 py-3">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--muted)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
                <path d="M11 4a7 7 0 1 1 0 14a7 7 0 0 1 0-14zM21 21l-4.3-4.3" />
              </svg>
              <input
                type="text"
                name="q"
                placeholder="Job title, skill or company"
                className="w-full min-w-0 bg-transparent text-sm text-foreground outline-none placeholder:text-muted"
              />
            </label>
            <button
              type="submit"
              className="shrink-0 rounded-xl bg-accent px-6 py-3 text-sm font-medium text-accent-foreground transition-colors hover:bg-accent-hover"
            >
              Search jobs
            </button>
          </form>
          <div
            style={{ animationDelay: "280ms" }}
            className="animate-fade-in-up mt-5 flex flex-wrap items-center justify-center gap-2 text-sm"
          >
            <span className="text-white/60">Popular:</span>
            {["Engineering", "Design", "Customer support", "Marketing", "Data", "Sales"].map(
              (tag) => (
                <Link
                  key={tag}
                  href={`/jobs?q=${encodeURIComponent(tag)}`}
                  className="rounded-full bg-white/10 px-3 py-1 text-white/90 transition-colors hover:bg-white/20"
                >
                  {tag}
                </Link>
              ),
            )}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-4">
        <AdSlot slot="home-top" />

        <section className="mt-12 pb-16">
          <h2 className="mb-5 text-lg font-medium">Latest remote jobs</h2>
          <div className="grid grid-cols-1 gap-4">
            {(jobs ?? []).length === 0 && (
              <p className="text-sm text-foreground/60">
                No jobs published yet - the first scrape run will populate
                this.
              </p>
            )}
            {(jobs as Job[] | null)?.map((job, i) => (
              <JobCard key={job.id} job={job} index={i} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
