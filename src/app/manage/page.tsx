import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin";
import JobRow from "./JobRow";

const STATUSES = ["pending_review", "active", "expired", "flagged", "duplicate"];

export default async function ManageJobsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string; missing?: string }>;
}) {
  const params = await searchParams;
  const supabase = createAdminClient();

  let query = supabase
    .from("jobs")
    .select("id, title, company_name, status, description")
    .order("created_at", { ascending: false })
    .limit(100);

  if (params.status) query = query.eq("status", params.status);
  if (params.q) query = query.or(`title.ilike.%${params.q}%,company_name.ilike.%${params.q}%`);
  if (params.missing === "1") query = query.eq("description", "");

  const [{ data: jobs }, { count: pendingCount }, { count: missingCount }] = await Promise.all([
    query,
    supabase.from("jobs").select("*", { count: "exact", head: true }).eq("status", "pending_review"),
    supabase.from("jobs").select("*", { count: "exact", head: true }).eq("description", ""),
  ]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">Manage jobs</h1>
        <Link
          href="/manage/new"
          className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover hover:shadow"
        >
          + Add job
        </Link>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-black/[0.06] bg-white p-4 shadow-sm">
          <p className="text-2xl font-semibold tracking-tight">{pendingCount ?? 0}</p>
          <p className="text-sm text-foreground/60">Pending review</p>
        </div>
        <div className="rounded-xl border border-black/[0.06] bg-white p-4 shadow-sm">
          <p className="text-2xl font-semibold tracking-tight">{missingCount ?? 0}</p>
          <p className="text-sm text-foreground/60">Missing description</p>
        </div>
      </div>

      <form
        method="get"
        className="mt-6 flex flex-col gap-3 rounded-xl border border-black/[0.06] bg-white p-4 shadow-sm sm:flex-row sm:items-end"
      >
        <div className="flex-1">
          <label className="mb-1 block text-xs font-medium text-foreground/50">Search</label>
          <input
            type="text"
            name="q"
            defaultValue={params.q}
            placeholder="Title or company"
            className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-foreground/50">Status</label>
          <select
            name="status"
            defaultValue={params.status ?? ""}
            className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
          >
            <option value="">All statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <label className="flex items-center gap-2 pb-2 text-sm text-foreground/70">
          <input type="checkbox" name="missing" value="1" defaultChecked={params.missing === "1"} />
          Missing description only
        </label>
        <button
          type="submit"
          className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover hover:shadow"
        >
          Filter
        </button>
      </form>

      <div className="mt-6 space-y-2">
        {(jobs ?? []).length === 0 && <p className="text-sm text-foreground/60">No jobs match those filters.</p>}
        {jobs?.map((job) => <JobRow key={job.id} job={job} />)}
      </div>
    </div>
  );
}
