import Link from "next/link";
import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireJobsManager } from "@/lib/manage/guard";

export const metadata = { title: "Applicants" };

const STATUS_STYLE: Record<string, string> = {
  submitted: "bg-slate-100 text-slate-600",
  viewed: "bg-info-bg text-info-foreground",
  shortlisted: "bg-success-bg text-success-foreground",
  rejected: "bg-danger-bg text-danger-foreground",
  bounced: "bg-warning-bg text-warning-foreground",
  failed: "bg-danger-bg text-danger-foreground",
};

export default async function JobApplicantsPage({ params }: { params: Promise<{ id: string }> }) {
  await requireJobsManager();
  const { id } = await params;
  const supabase = createAdminClient();

  const [{ data: job }, { data: applications }] = await Promise.all([
    supabase.from("jobs").select("id, title, company_name").eq("id", id).maybeSingle(),
    supabase
      .from("applications")
      .select("id, job_seeker_id, method, status, cover_letter, submitted_at, profiles(full_name)")
      .eq("job_id", id)
      .order("submitted_at", { ascending: false }),
  ]);

  if (!job) notFound();

  const jobSeekerIds = (applications ?? []).map((a) => a.job_seeker_id);

  const [{ data: authUsers }, { data: resumes }] = await Promise.all([
    supabase.auth.admin.listUsers({ page: 1, perPage: 500 }),
    jobSeekerIds.length > 0
      ? supabase.from("resumes").select("job_seeker_id, file_url").in("job_seeker_id", jobSeekerIds).eq("is_primary", true)
      : Promise.resolve({ data: [] as { job_seeker_id: string; file_url: string }[] }),
  ]);

  const emailById = new Map(authUsers?.users.map((u) => [u.id, u.email ?? "—"]) ?? []);
  const resumeById = new Map((resumes ?? []).map((r) => [r.job_seeker_id, r.file_url]));

  type JoinedApplication = {
    id: string;
    job_seeker_id: string;
    method: string;
    status: string;
    cover_letter: string | null;
    submitted_at: string;
    profiles: { full_name: string | null } | { full_name: string | null }[] | null;
  };

  const rows = ((applications ?? []) as unknown as JoinedApplication[]).map((a) => {
    const profile = Array.isArray(a.profiles) ? a.profiles[0] : a.profiles;
    return {
      id: a.id,
      fullName: profile?.full_name ?? null,
      email: emailById.get(a.job_seeker_id) ?? "—",
      method: a.method,
      status: a.status,
      coverLetter: a.cover_letter,
      submittedAt: a.submitted_at,
      resumeUrl: resumeById.get(a.job_seeker_id) ?? null,
    };
  });

  return (
    <div>
      <Link href="/manage" className="text-sm text-foreground/60 hover:text-accent">
        ← Back to manage jobs
      </Link>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight">Applicants</h1>
      <p className="mt-1 text-sm text-foreground/60">
        {job.title} at {job.company_name} · {rows.length} applicant{rows.length === 1 ? "" : "s"}
      </p>

      <div className="mt-4 overflow-x-auto rounded-xl border border-black/[0.06] bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-black/[0.06] text-xs uppercase tracking-wide text-foreground/40">
              <th className="px-4 py-3 font-medium">Applicant</th>
              <th className="py-3 pr-4 font-medium">Method</th>
              <th className="py-3 pr-4 font-medium">Status</th>
              <th className="py-3 pr-4 font-medium">Submitted</th>
              <th className="py-3 pr-4 font-medium">Resume</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-b border-black/[0.04] align-top last:border-b-0 hover:bg-surface">
                <td className="px-4 py-3">
                  <p className="font-medium">{r.fullName ?? "—"}</p>
                  <p className="text-foreground/60">{r.email}</p>
                  {r.coverLetter && <p className="mt-1 line-clamp-2 max-w-sm text-xs text-foreground/50">{r.coverLetter}</p>}
                </td>
                <td className="py-3 pr-4 capitalize text-foreground/70">{r.method}</td>
                <td className="py-3 pr-4">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${STATUS_STYLE[r.status] ?? "bg-slate-100 text-slate-600"}`}>
                    {r.status}
                  </span>
                </td>
                <td className="py-3 pr-4 whitespace-nowrap text-foreground/70">{new Date(r.submittedAt).toLocaleString()}</td>
                <td className="py-3 pr-4">
                  {r.resumeUrl ? (
                    <a href={r.resumeUrl} target="_blank" rel="noreferrer" className="text-accent hover:underline">
                      View ↗
                    </a>
                  ) : (
                    <span className="text-foreground/40">—</span>
                  )}
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-sm text-foreground/60">
                  No applicants yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
