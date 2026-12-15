import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/supabase/currentUser";
import QueueList, { type QueueJob } from "./QueueList";
import AutoApplyQueueList, { type AutoApplyItem } from "./AutoApplyQueueList";

export const metadata = { title: "Apply queue" };

export default async function QueuePage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const { user, role } = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard/queue");
  if (role !== "job_seeker") redirect("/dashboard");

  const { tab = "saved" } = await searchParams;
  const supabase = await createClient();

  const [{ data: saved }, { data: applications }, { data: autoApplyRows }] = await Promise.all([
    supabase
      .from("saved_jobs")
      .select("job_id, jobs(id, title, company_name, salary_range, location_type, status)")
      .eq("job_seeker_id", user.id)
      .order("created_at", { ascending: false }),
    supabase.from("applications").select("job_id").eq("job_seeker_id", user.id),
    supabase
      .from("auto_apply_queue")
      .select("id, recruiter_email, draft_subject, draft_body, status, failure_reason, created_at, jobs(title, company_name)")
      .eq("job_seeker_id", user.id)
      .eq("status", "pending")
      .order("created_at", { ascending: false }),
  ]);

  const appliedJobIds = new Set((applications ?? []).map((a) => a.job_id));

  const jobs: QueueJob[] = (saved ?? [])
    .map((s) => (Array.isArray(s.jobs) ? s.jobs[0] : s.jobs))
    .filter((j): j is NonNullable<typeof j> => !!j && j.status === "active" && !appliedJobIds.has(j.id));

  const autoApplyItems: AutoApplyItem[] = (autoApplyRows ?? []).map((r) => {
    const job = Array.isArray(r.jobs) ? r.jobs[0] : r.jobs;
    return {
      id: r.id,
      jobTitle: job?.title ?? "Job no longer listed",
      companyName: job?.company_name ?? "",
      recruiterEmail: r.recruiter_email,
      draftSubject: r.draft_subject,
      draftBody: r.draft_body,
    };
  });

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">Apply queue</h1>
      <p className="mt-1 text-sm text-foreground/60">Review and send your applications.</p>

      <div className="mt-5 flex w-fit rounded-xl bg-background p-1 text-sm">
        <Link
          href="/dashboard/queue?tab=saved"
          className={`rounded-lg px-4 py-2 text-center font-medium transition-colors ${
            tab !== "email" ? "bg-white text-accent shadow-sm" : "text-foreground/50"
          }`}
        >
          Saved jobs ({jobs.length})
        </Link>
        <Link
          href="/dashboard/queue?tab=email"
          className={`rounded-lg px-4 py-2 text-center font-medium transition-colors ${
            tab === "email" ? "bg-white text-accent shadow-sm" : "text-foreground/50"
          }`}
        >
          Email applications ({autoApplyItems.length})
        </Link>
      </div>

      <div className="mt-5">
        {tab === "email" ? <AutoApplyQueueList items={autoApplyItems} /> : <QueueList jobs={jobs} />}
      </div>
    </div>
  );
}
