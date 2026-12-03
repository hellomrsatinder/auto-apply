import { createAdminClient } from "@/lib/supabase/admin";
import { ReportActions, JobFlagToggle, CompanyFlagToggle } from "./ModerationControls";

export const metadata = { title: "Admin · Moderation" };

export default async function ModerationPage() {
  const supabase = createAdminClient();

  const [{ data: reports }, { data: flaggedJobs }, { data: flaggedCompanies }, { data: recentJobs }] =
    await Promise.all([
      supabase
        .from("reports")
        .select("id, entity_type, entity_id, reason, created_at")
        .eq("status", "open")
        .order("created_at", { ascending: false })
        .limit(50),
      supabase
        .from("jobs")
        .select("id, title, company_name")
        .eq("status", "flagged")
        .order("created_at", { ascending: false }),
      supabase
        .from("companies")
        .select("id, name, flag_reason")
        .eq("is_flagged", true),
      supabase
        .from("jobs")
        .select("id, title, company_name, status, is_featured")
        .order("created_at", { ascending: false })
        .limit(25),
    ]);

  const jobIds = (reports ?? []).filter((r) => r.entity_type === "job").map((r) => r.entity_id);
  const companyIds = (reports ?? []).filter((r) => r.entity_type === "company").map((r) => r.entity_id);

  const [{ data: reportedJobs }, { data: reportedCompanies }] = await Promise.all([
    jobIds.length
      ? supabase.from("jobs").select("id, title, company_name").in("id", jobIds)
      : Promise.resolve({ data: [] as { id: string; title: string; company_name: string }[] }),
    companyIds.length
      ? supabase.from("companies").select("id, name").in("id", companyIds)
      : Promise.resolve({ data: [] as { id: string; name: string }[] }),
  ]);

  const jobTitleById = new Map((reportedJobs ?? []).map((j) => [j.id, `${j.title} — ${j.company_name}`]));
  const companyNameById = new Map((reportedCompanies ?? []).map((c) => [c.id, c.name]));

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm text-foreground/50">Overview / Moderation</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">Moderation</h1>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="rounded-xl bg-danger-bg p-4 shadow-sm">
          <p className="text-2xl font-semibold tracking-tight text-danger-foreground">{reports?.length ?? 0}</p>
          <p className="text-sm text-danger-foreground">Open reports</p>
        </div>
        <div className="rounded-xl border border-black/[0.06] bg-white p-4 shadow-sm">
          <p className="text-2xl font-semibold tracking-tight">{flaggedJobs?.length ?? 0}</p>
          <p className="text-sm text-foreground/60">Flagged jobs</p>
        </div>
        <div className="rounded-xl border border-black/[0.06] bg-white p-4 shadow-sm">
          <p className="text-2xl font-semibold tracking-tight">{flaggedCompanies?.length ?? 0}</p>
          <p className="text-sm text-foreground/60">Flagged companies</p>
        </div>
      </div>

      <section>
        <h2 className="text-lg font-semibold tracking-tight">Open reports</h2>
        <div className="mt-3 space-y-2">
          {(reports ?? []).length === 0 && (
            <p className="text-sm text-foreground/60">No open reports.</p>
          )}
          {reports?.map((r) => (
            <div
              key={r.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border-l-4 border-danger-foreground/60 bg-white p-3 text-sm shadow-sm"
            >
              <div className="min-w-0">
                <p className="font-medium">
                  {r.entity_type === "job"
                    ? jobTitleById.get(r.entity_id) ?? "Unknown job"
                    : companyNameById.get(r.entity_id) ?? "Unknown company"}
                </p>
                <p className="text-foreground/60">{r.reason}</p>
              </div>
              <ReportActions reportId={r.id} />
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-lg font-semibold tracking-tight">Flagged jobs</h2>
        <div className="mt-3 space-y-2">
          {(flaggedJobs ?? []).length === 0 && (
            <p className="text-sm text-foreground/60">No flagged jobs.</p>
          )}
          {flaggedJobs?.map((j) => (
            <div
              key={j.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-black/[0.06] bg-white p-3 text-sm shadow-sm"
            >
              <p>
                {j.title} — {j.company_name}
              </p>
              <JobFlagToggle jobId={j.id} status="flagged" isFeatured={false} />
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-lg font-semibold tracking-tight">Flagged companies</h2>
        <div className="mt-3 space-y-2">
          {(flaggedCompanies ?? []).length === 0 && (
            <p className="text-sm text-foreground/60">No flagged companies.</p>
          )}
          {flaggedCompanies?.map((c) => (
            <div
              key={c.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-black/[0.06] bg-white p-3 text-sm shadow-sm"
            >
              <div className="min-w-0">
                <p className="font-medium">{c.name}</p>
                <p className="text-foreground/60">{c.flag_reason}</p>
              </div>
              <CompanyFlagToggle companyId={c.id} isFlagged />
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-lg font-semibold tracking-tight">Recent jobs (spam / featured controls)</h2>
        <div className="mt-3 space-y-2">
          {recentJobs?.map((j) => (
            <div
              key={j.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-black/[0.06] bg-white p-3 text-sm shadow-sm"
            >
              <div className="min-w-0">
                <p>
                  {j.title} — {j.company_name}
                </p>
                <p className="text-xs capitalize text-foreground/60">
                  {j.status}
                  {j.is_featured ? " · featured" : ""}
                </p>
              </div>
              <JobFlagToggle jobId={j.id} status={j.status} isFeatured={j.is_featured} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
