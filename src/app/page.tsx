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
      <section className="relative overflow-hidden px-4 py-20 sm:py-28">
        <div
          aria-hidden
          className="animate-blob pointer-events-none absolute -top-24 left-1/2 h-72 w-[36rem] -translate-x-1/2 rounded-full bg-accent/10 blur-3xl"
        />
        <div className="relative mx-auto max-w-2xl text-center">
          <span className="animate-fade-in-up inline-block rounded-full border border-black/[0.06] bg-surface px-3 py-1 text-xs font-medium text-foreground/60">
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
            className="animate-fade-in-up mx-auto mt-5 max-w-xl text-base text-foreground/60"
          >
            Browse fully remote roles matched to your skills and apply in one
            click.
          </p>
          <div style={{ animationDelay: "240ms" }} className="animate-fade-in-up mt-8">
            <Link
              href="/jobs"
              className="inline-block rounded-md bg-accent px-6 py-3 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:-translate-y-0.5 hover:bg-accent-hover hover:shadow-md"
            >
              Browse remote jobs
            </Link>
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
