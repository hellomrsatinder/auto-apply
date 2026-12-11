import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/supabase/currentUser";
import QueueList, { type QueueJob } from "./QueueList";

export const metadata = { title: "Apply queue" };

export default async function QueuePage() {
  const { user, role } = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard/queue");
  if (role !== "job_seeker") redirect("/dashboard");

  const supabase = await createClient();
  const [{ data: saved }, { data: applications }] = await Promise.all([
    supabase
      .from("saved_jobs")
      .select("job_id, jobs(id, title, company_name, salary_range, location_type, status)")
      .eq("job_seeker_id", user.id)
      .order("created_at", { ascending: false }),
    supabase.from("applications").select("job_id").eq("job_seeker_id", user.id),
  ]);

  const appliedJobIds = new Set((applications ?? []).map((a) => a.job_id));

  const jobs: QueueJob[] = (saved ?? [])
    .map((s) => (Array.isArray(s.jobs) ? s.jobs[0] : s.jobs))
    .filter((j): j is NonNullable<typeof j> => !!j && j.status === "active" && !appliedJobIds.has(j.id));

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">Apply queue</h1>
      <p className="mt-1 text-sm text-foreground/60">
        Jobs you saved from Job matches, ready to review and send. {jobs.length} waiting.
      </p>
      <div className="mt-5">
        <QueueList jobs={jobs} />
      </div>
    </div>
  );
}
