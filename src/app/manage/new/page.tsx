import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin";
import { createJob } from "../actions";
import JobFields from "../JobFields";

export const metadata = { title: "Add job" };

export default async function NewJobPage() {
  const supabase = createAdminClient();
  const { data: categories } = await supabase.from("job_categories").select("id, name").order("name");

  return (
    <div className="mx-auto max-w-2xl">
      <Link href="/manage" className="text-sm text-foreground/60 hover:text-accent">
        ← Back to manage jobs
      </Link>
      <h2 className="mt-2 text-xl font-semibold tracking-tight">Add job</h2>

      <form
        action={createJob}
        className="mt-6 flex flex-col gap-4 rounded-xl border border-black/[0.06] bg-white p-6 shadow-sm"
      >
        <JobFields categories={categories ?? []} />
        <button
          type="submit"
          className="mt-1 rounded-md bg-accent px-4 py-2.5 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover hover:shadow"
        >
          Create job
        </button>
      </form>
    </div>
  );
}
