import Link from "next/link";
import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { updateJob } from "../actions";
import JobFields from "../JobFields";

export const metadata = { title: "Edit job" };

export default async function EditJobPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = createAdminClient();

  const [{ data: job }, { data: categories }] = await Promise.all([
    supabase.from("jobs").select("*").eq("id", id).maybeSingle(),
    supabase.from("job_categories").select("id, name").order("name"),
  ]);

  if (!job) notFound();

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <Link href="/manage" className="text-sm text-foreground/60 hover:text-accent">
        ← Back to manage jobs
      </Link>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight">Edit job</h1>

      <form
        action={updateJob.bind(null, job.id)}
        className="mt-6 flex flex-col gap-4 rounded-xl border border-black/[0.06] bg-white p-6 shadow-sm"
      >
        <JobFields job={job} categories={categories ?? []} />
        <button
          type="submit"
          className="mt-1 rounded-md bg-accent px-4 py-2.5 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover hover:shadow"
        >
          Save changes
        </button>
      </form>
    </div>
  );
}
