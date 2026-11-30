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
    <div className="mx-auto max-w-5xl px-4 py-16">
      <section className="text-center">
        <h1 className="text-3xl font-semibold sm:text-4xl">
          Remote jobs only. No office, no commute.
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-foreground/70">
          Browse fully remote roles matched to your skills and apply in one
          click.
        </p>
        <Link
          href="/jobs"
          className="mt-6 inline-block rounded-md bg-foreground px-5 py-2.5 text-sm text-background"
        >
          Browse remote jobs
        </Link>
      </section>

      <div className="mt-12">
        <AdSlot slot="home-top" />
      </div>

      <section className="mt-12">
        <h2 className="mb-4 text-lg font-medium">Latest remote jobs</h2>
        <div className="grid gap-4">
          {(jobs ?? []).length === 0 && (
            <p className="text-sm text-foreground/60">
              No jobs published yet - the first scrape run will populate this.
            </p>
          )}
          {(jobs as Job[] | null)?.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>
      </section>
    </div>
  );
}
