import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Page not found" };

export default async function NotFound() {
  const supabase = await createClient();
  const { data: engineering } = await supabase
    .from("job_categories")
    .select("id")
    .eq("name", "Engineering")
    .maybeSingle();

  return (
    <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
      <p className="text-6xl font-extrabold tracking-tight text-accent">404</p>
      <h1 className="mt-4 text-2xl font-bold tracking-tight">This page isn&apos;t here</h1>
      <p className="mt-2 text-sm text-foreground/60">
        The job may have been filled or removed, or the link is wrong. Jobs are taken down as soon as
        they close.
      </p>

      <form action="/jobs" className="mx-auto mt-6 flex max-w-md gap-2">
        <input
          type="text"
          name="q"
          placeholder="Search remote jobs"
          className="flex-1 rounded-md border border-black/10 bg-white px-3 py-2 text-sm focus:border-accent focus:outline-none"
        />
        <button
          type="submit"
          className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground transition-colors hover:bg-accent-hover"
        >
          Search
        </button>
      </form>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
        <Link href="/jobs" className="rounded-full border border-black/10 px-4 py-2 text-sm font-medium transition-colors hover:bg-black/[0.03]">
          Browse all jobs
        </Link>
        {engineering && (
          <Link
            href={`/jobs?category=${engineering.id}`}
            className="rounded-full border border-black/10 px-4 py-2 text-sm font-medium transition-colors hover:bg-black/[0.03]"
          >
            Engineering jobs
          </Link>
        )}
        <Link href="/blog" className="rounded-full border border-black/10 px-4 py-2 text-sm font-medium transition-colors hover:bg-black/[0.03]">
          Career guides
        </Link>
        <Link href="/help" className="rounded-full border border-black/10 px-4 py-2 text-sm font-medium transition-colors hover:bg-black/[0.03]">
          Help center
        </Link>
      </div>
    </div>
  );
}
