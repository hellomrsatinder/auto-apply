import Link from "next/link";
import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireJobsManager } from "@/lib/manage/guard";

export const metadata = { title: "Job" };

const STATUS_STYLE: Record<string, string> = {
  active: "bg-success-bg text-success-foreground",
  pending_review: "bg-warning-bg text-warning-foreground",
  expired: "bg-slate-100 text-slate-600",
  flagged: "bg-danger-bg text-danger-foreground",
  duplicate: "bg-slate-100 text-slate-600",
};

const APPLICATION_STATUS_STYLE: Record<string, string> = {
  submitted: "bg-slate-100 text-slate-600",
  viewed: "bg-info-bg text-info-foreground",
  shortlisted: "bg-success-bg text-success-foreground",
  rejected: "bg-danger-bg text-danger-foreground",
  bounced: "bg-warning-bg text-warning-foreground",
  failed: "bg-danger-bg text-danger-foreground",
};

type JoinedJob = {
  id: string;
  title: string;
  company_name: string;
  company_id: string | null;
  status: string;
  description: string;
  summary: string | null;
  salary_range: string | null;
  location_type: string;
  region_restriction: string | null;
  external_url: string;
  apply_url: string | null;
  posted_at: string;
  created_at: string;
  source_id: string | null;
  sources: { name: string } | { name: string }[] | null;
  job_categories: { name: string } | { name: string }[] | null;
  job_skills: ({ skills: { name: string } | { name: string }[] | null } | null)[] | null;
  companies:
    | { id: string; industry: string | null; team_size: string | null; website: string | null; linkedin_url: string | null; career_page_url: string | null }
    | { id: string; industry: string | null; team_size: string | null; website: string | null; linkedin_url: string | null; career_page_url: string | null }[]
    | null;
  recruiter_contacts: { name: string | null; email: string | null; linkedin_url: string | null }[] | null;
};

async function loadApplicants(supabase: ReturnType<typeof createAdminClient>, jobId: string) {
  const { data: applications } = await supabase
    .from("applications")
    .select("id, job_seeker_id, method, status, cover_letter, submitted_at, profiles(full_name)")
    .eq("job_id", jobId)
    .order("submitted_at", { ascending: false });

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

  return ((applications ?? []) as unknown as JoinedApplication[]).map((a) => {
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
}

export default async function JobDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  await requireJobsManager();
  const { id } = await params;
  const { tab = "details" } = await searchParams;
  const supabase = createAdminClient();

  const [{ data: job }, { count: applicantCount }] = await Promise.all([
    supabase
      .from("jobs")
      .select(
        "id, title, company_name, company_id, status, description, summary, salary_range, location_type, region_restriction, external_url, apply_url, posted_at, created_at, source_id, sources(name), job_categories(name), job_skills(skills(name)), companies(id, industry, team_size, website, linkedin_url, career_page_url), recruiter_contacts(name, email, linkedin_url)",
      )
      .eq("id", id)
      .maybeSingle(),
    supabase.from("applications").select("*", { count: "exact", head: true }).eq("job_id", id),
  ]);

  if (!job) notFound();

  const j = job as unknown as JoinedJob;
  const source = Array.isArray(j.sources) ? j.sources[0] : j.sources;
  const category = Array.isArray(j.job_categories) ? j.job_categories[0] : j.job_categories;
  const company = Array.isArray(j.companies) ? j.companies[0] : j.companies;
  const contact = (j.recruiter_contacts ?? [])[0] ?? null;
  const skillNames = (j.job_skills ?? [])
    .map((js) => (js?.skills ? (Array.isArray(js.skills) ? js.skills[0]?.name : js.skills.name) : null))
    .filter((n): n is string => !!n);

  const applicants = tab === "applicants" ? await loadApplicants(supabase, id) : [];

  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/manage" className="text-sm text-foreground/60 hover:text-accent">
        ← Back to manage jobs
      </Link>

      <div className="mt-2 flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{j.title}</h1>
          <p className="mt-1 text-sm text-foreground/60">
            {j.company_id ? (
              <Link href={`/admin/companies/${j.company_id}`} className="hover:text-accent hover:underline">
                {j.company_name}
              </Link>
            ) : (
              j.company_name
            )}{" "}
            · Posted {new Date(j.posted_at).toLocaleDateString()}
            {j.source_id && <> · Scraped {new Date(j.created_at).toLocaleDateString()}</>}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${STATUS_STYLE[j.status] ?? "bg-slate-100 text-slate-600"}`}>
            {j.status.replace(/_/g, " ")}
          </span>
          <Link href={`/manage/${id}/edit`} className="rounded-md border border-black/10 px-3 py-1.5 text-xs font-medium transition-colors hover:bg-black/[0.03]">
            Edit
          </Link>
        </div>
      </div>

      <div className="mt-5 flex gap-1 border-b border-black/[0.06]">
        <Link
          href={`/manage/${id}`}
          className={`border-b-2 px-3 py-2 text-sm font-medium transition-colors ${
            tab === "details" ? "border-accent text-accent" : "border-transparent text-foreground/60 hover:text-foreground"
          }`}
        >
          Details
        </Link>
        <Link
          href={`/manage/${id}?tab=applicants`}
          className={`border-b-2 px-3 py-2 text-sm font-medium transition-colors ${
            tab === "applicants" ? "border-accent text-accent" : "border-transparent text-foreground/60 hover:text-foreground"
          }`}
        >
          Applicants · {applicantCount ?? 0}
        </Link>
      </div>

      {tab === "applicants" ? (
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
              {applicants.map((r) => (
                <tr key={r.id} className="border-b border-black/[0.04] align-top last:border-b-0 hover:bg-surface">
                  <td className="px-4 py-3">
                    <p className="font-medium">{r.fullName ?? "—"}</p>
                    <p className="text-foreground/60">{r.email}</p>
                    {r.coverLetter && <p className="mt-1 line-clamp-2 max-w-sm text-xs text-foreground/50">{r.coverLetter}</p>}
                  </td>
                  <td className="py-3 pr-4 capitalize text-foreground/70">{r.method}</td>
                  <td className="py-3 pr-4">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${APPLICATION_STATUS_STYLE[r.status] ?? "bg-slate-100 text-slate-600"}`}>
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
              {applicants.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-sm text-foreground/60">
                    No applicants yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-[1fr_280px]">
          <div className="rounded-xl border border-black/[0.06] bg-white p-6 shadow-sm">
            <dl className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-foreground/50">Location</dt>
                <dd className="font-medium capitalize">{j.region_restriction ?? j.location_type}</dd>
              </div>
              <div>
                <dt className="text-foreground/50">Platform</dt>
                <dd className="font-medium">{source?.name ?? "Employer"}</dd>
              </div>
              <div>
                <dt className="text-foreground/50">Category</dt>
                <dd className="font-medium">{category?.name ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-foreground/50">Salary range</dt>
                <dd className="font-medium">{j.salary_range ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-foreground/50">Job URL</dt>
                <dd className="font-medium">
                  <a href={j.external_url} target="_blank" rel="noreferrer" className="text-accent hover:underline">
                    View ↗
                  </a>
                </dd>
              </div>
              {j.apply_url && j.apply_url !== j.external_url && (
                <div>
                  <dt className="text-foreground/50">Apply URL</dt>
                  <dd className="font-medium">
                    <a href={j.apply_url} target="_blank" rel="noreferrer" className="text-accent hover:underline">
                      View ↗
                    </a>
                  </dd>
                </div>
              )}
            </dl>

            {skillNames.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-1.5">
                {skillNames.map((s) => (
                  <span key={s} className="rounded-full bg-accent-soft px-2.5 py-1 text-xs text-accent">
                    {s}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-5 whitespace-pre-wrap text-sm leading-relaxed text-foreground/80">{j.description || "No description."}</div>
          </div>

          <div className="rounded-xl border border-black/[0.06] bg-white p-5 shadow-sm">
            <h2 className="text-sm font-semibold tracking-tight">Company</h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div>
                <dt className="text-xs text-foreground/50">Industry</dt>
                <dd>{company?.industry ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-xs text-foreground/50">Team size</dt>
                <dd>{company?.team_size ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-xs text-foreground/50">Website</dt>
                <dd>
                  {company?.website ? (
                    <a href={company.website} target="_blank" rel="noreferrer" className="text-accent hover:underline">
                      {company.website}
                    </a>
                  ) : (
                    "—"
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-foreground/50">Career page</dt>
                <dd>
                  {company?.career_page_url ? (
                    <a href={company.career_page_url} target="_blank" rel="noreferrer" className="text-accent hover:underline">
                      View ↗
                    </a>
                  ) : (
                    "—"
                  )}
                </dd>
              </div>
            </dl>

            <h2 className="mt-5 text-sm font-semibold tracking-tight">Hiring contact</h2>
            {contact?.name || contact?.email || contact?.linkedin_url ? (
              <dl className="mt-3 space-y-1 text-sm">
                {contact.name && <dd className="font-medium">{contact.name}</dd>}
                {contact.email && (
                  <dd>
                    <a href={`mailto:${contact.email}`} className="text-accent hover:underline">
                      {contact.email}
                    </a>
                  </dd>
                )}
                {contact.linkedin_url && (
                  <dd>
                    <a href={contact.linkedin_url} target="_blank" rel="noreferrer" className="text-accent hover:underline">
                      LinkedIn ↗
                    </a>
                  </dd>
                )}
              </dl>
            ) : (
              <p className="mt-2 text-sm text-foreground/50">Not set yet.</p>
            )}
            {company?.id && (
              <Link href={`/admin/companies/${company.id}`} className="mt-3 block text-xs text-accent hover:underline">
                Manage company →
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
