import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/supabase/currentUser";

export const metadata = { title: "Applications" };

type AppRow = {
  id: string;
  status: string;
  submitted_at: string;
  jobs: { id: string; title: string; company_name: string } | { id: string; title: string; company_name: string }[] | null;
};

const COLUMNS: { key: string; label: string }[] = [
  { key: "saved", label: "Saved" },
  { key: "submitted", label: "Applied" },
  { key: "viewed", label: "Viewed" },
  { key: "interview", label: "Interview" },
  { key: "offer", label: "Offer" },
  { key: "closed", label: "Closed" },
];

function columnFor(status: string): string {
  if (status === "rejected" || status === "bounced" || status === "failed") return "closed";
  return status;
}

export default async function ApplicationsPage() {
  const { user, role } = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard/applications");
  if (role !== "job_seeker") redirect("/dashboard");

  const supabase = await createClient();
  const [{ data: applications }, { data: saved }] = await Promise.all([
    supabase
      .from("applications")
      .select("id, status, submitted_at, jobs(id, title, company_name)")
      .eq("job_seeker_id", user.id)
      .order("submitted_at", { ascending: false }),
    supabase
      .from("saved_jobs")
      .select("job_id, created_at, jobs(id, title, company_name, status)")
      .eq("job_seeker_id", user.id),
  ]);

  const total = applications?.length ?? 0;
  const replied = (applications ?? []).filter((a) => a.status !== "submitted").length;
  const replyRate = total > 0 ? Math.round((replied / total) * 100) : 0;
  const interviewCount = (applications ?? []).filter((a) => a.status === "interview").length;

  const appliedJobIdsForSaved = new Set(
    ((applications ?? []) as AppRow[])
      .map((a) => (Array.isArray(a.jobs) ? a.jobs[0]?.id : a.jobs?.id))
      .filter(Boolean),
  );

  const columns: Record<string, { title: string; company: string; href: string; note?: string }[]> = {};
  for (const c of COLUMNS) columns[c.key] = [];

  for (const s of saved ?? []) {
    const job = Array.isArray(s.jobs) ? s.jobs[0] : s.jobs;
    if (!job || job.status !== "active" || appliedJobIdsForSaved.has(job.id)) continue;
    columns.saved.push({ title: job.title, company: job.company_name, href: `/dashboard/matches?job=${job.id}` });
  }
  for (const a of (applications ?? []) as AppRow[]) {
    const job = Array.isArray(a.jobs) ? a.jobs[0] : a.jobs;
    if (!job) continue;
    const col = columnFor(a.status);
    if (!columns[col]) continue;
    columns[col].push({ title: job.title, company: job.company_name, href: `/jobs/${job.id}` });
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">Applications</h1>
      <p className="mt-1 text-sm text-foreground/60">
        {total} application{total === 1 ? "" : "s"} · {replyRate}% reply rate · {interviewCount} interview
        {interviewCount === 1 ? "" : "s"} in progress
      </p>

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {COLUMNS.map((c) => (
          <div key={c.key} className="rounded-xl border border-black/[0.06] bg-white p-3 shadow-sm">
            <p className="mb-2 flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-foreground/50">
              {c.label} <span className="rounded-full bg-background px-1.5">{columns[c.key].length}</span>
            </p>
            <div className="flex flex-col gap-2">
              {columns[c.key].map((card, i) => (
                <Link
                  key={i}
                  href={card.href}
                  className="rounded-lg border border-black/[0.06] p-2.5 text-xs transition-colors hover:bg-surface"
                >
                  <p className="font-medium text-foreground">{card.title}</p>
                  <p className="text-foreground/60">{card.company}</p>
                </Link>
              ))}
              {columns[c.key].length === 0 && <p className="text-xs text-foreground/40">—</p>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
