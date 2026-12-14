import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { avatarColor, initials } from "@/lib/avatar";

const STATUS_COLUMNS = [
  { key: "submitted", label: "New", dot: "bg-blue-500" },
  { key: "viewed", label: "Viewed", dot: "bg-sky-500" },
  { key: "shortlisted", label: "Shortlisted", dot: "bg-amber-500" },
  { key: "rejected", label: "Not selected", dot: "bg-slate-400" },
] as const;

function daysAgo(n: number) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
}

export default async function HiringPersonHome({ userId }: { userId: string }) {
  const supabase = await createClient();

  // Only the signed-in user's OWN row is read with the regular (RLS-bound)
  // client. Every query after this uses the admin client (applications and
  // other hiring_persons' profiles aren't readable under RLS the way
  // /manage's staff-only queries already rely on) but is always filtered by
  // this server-derived companyId, never anything client-supplied - so one
  // employer can't see another's data even though the admin client itself
  // has no row-level restriction.
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, headline, company_id")
    .eq("id", userId)
    .single();

  const companyId = profile?.company_id ?? null;
  const firstName = profile?.full_name?.split(" ")[0] ?? "there";

  if (!companyId) {
    return (
      <div className="rounded-xl border border-black/[0.06] bg-white p-6 shadow-sm">
        <h1 className="text-lg font-semibold">Welcome, {firstName}</h1>
        <p className="mt-2 max-w-md text-sm text-foreground/60">
          Your account isn&apos;t linked to a company yet, so there&apos;s nothing to show here.
          Email us and we&apos;ll get that set up.
        </p>
        <a
          href="mailto:help@remotelyjobs.example?subject=Link%20my%20account%20to%20a%20company"
          className="mt-4 inline-block rounded-full bg-accent px-4 py-2.5 text-sm font-semibold text-accent-foreground"
        >
          Email us
        </a>
      </div>
    );
  }

  const admin = createAdminClient();
  const [{ data: company }, { data: jobs }] = await Promise.all([
    admin.from("companies").select("name, verification_status").eq("id", companyId).maybeSingle(),
    admin
      .from("jobs")
      .select("id, title, status, location_type, region_restriction, salary_range, view_count, posted_at, expires_at, applications(count)")
      .eq("company_id", companyId)
      .order("posted_at", { ascending: false }),
  ]);

  const jobIds = (jobs ?? []).map((j) => j.id);
  const livePosts = (jobs ?? []).filter((j) => j.status === "active");
  const jobNeedingSalary = livePosts.find((j) => !j.salary_range);

  const [{ data: viewRows }, { data: appRows }] = await Promise.all([
    jobIds.length
      ? admin.from("job_views").select("job_id, viewed_at").in("job_id", jobIds).gte("viewed_at", daysAgo(30).toISOString())
      : Promise.resolve({ data: [] as { job_id: string; viewed_at: string }[] }),
    jobIds.length
      ? admin
          .from("applications")
          .select("id, job_id, status, submitted_at, job_seeker_id, profiles(full_name)")
          .in("job_id", jobIds)
          .gte("submitted_at", daysAgo(30).toISOString())
      : Promise.resolve({ data: [] as { id: string; job_id: string; status: string; submitted_at: string; job_seeker_id: string; profiles: { full_name: string | null } | { full_name: string | null }[] | null }[] }),
  ]);

  const views30 = (viewRows ?? []).length;
  const applicants30 = (appRows ?? []).length;
  const applyRate = views30 > 0 ? ((applicants30 / views30) * 100).toFixed(1) : "0.0";

  const dayBuckets: { label: string; value: number }[] = [];
  for (let i = 13; i >= 0; i--) {
    const day = daysAgo(i);
    const label = day.toLocaleDateString(undefined, { month: "short", day: "numeric" });
    const count = (viewRows ?? []).filter((v) => new Date(v.viewed_at).toDateString() === day.toDateString()).length;
    dayBuckets.push({ label, value: count });
  }
  const maxDay = Math.max(1, ...dayBuckets.map((d) => d.value));

  const topJobId = (jobs ?? []).slice().sort((a, b) => (b.applications?.[0]?.count ?? 0) - (a.applications?.[0]?.count ?? 0))[0]?.id;
  const topJobApplicants = (appRows ?? []).filter((a) => a.job_id === topJobId);
  const topJobTitle = (jobs ?? []).find((j) => j.id === topJobId)?.title;

  function bucketFor(status: string) {
    if (status === "rejected" || status === "bounced" || status === "failed") return "rejected";
    return status;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Hiring dashboard</h1>
          <p className="text-sm text-foreground/50">
            {company?.name ?? "Your company"} · {livePosts.length} live post{livePosts.length === 1 ? "" : "s"}
          </p>
        </div>
        {company?.verification_status === "pending" && (
          <span className="rounded-full bg-warning-bg px-3 py-1.5 text-xs font-medium text-warning-foreground">
            Verification in review
          </span>
        )}
        {company?.verification_status === "unverified" && (
          <Link
            href="/get-verified"
            className="rounded-full bg-accent-soft px-3 py-1.5 text-xs font-medium text-accent hover:bg-accent-soft/70"
          >
            Get verified →
          </Link>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-xl bg-accent p-4 text-white shadow-sm">
          <p className="text-xs text-white/70">Live posts</p>
          <p className="mt-1 text-2xl font-semibold">{livePosts.length}</p>
        </div>
        <div className="rounded-xl border border-black/[0.06] bg-white p-4 shadow-sm">
          <p className="text-xs text-foreground/50">Views · 30 days</p>
          <p className="mt-1 text-2xl font-semibold">{views30}</p>
        </div>
        <div className="rounded-xl border border-black/[0.06] bg-white p-4 shadow-sm">
          <p className="text-xs text-foreground/50">Applicants · 30 days</p>
          <p className="mt-1 text-2xl font-semibold">{applicants30}</p>
        </div>
        <div className="rounded-xl border border-black/[0.06] bg-white p-4 shadow-sm">
          <p className="text-xs text-foreground/50">Apply rate</p>
          <p className="mt-1 text-2xl font-semibold">{applyRate}%</p>
          <p className="text-xs text-foreground/40">Applicants ÷ views</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_260px]">
        <div className="rounded-xl border border-black/[0.06] bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold">Post views · last 14 days</h2>
          <div className="mt-4 flex h-40 items-end gap-2">
            {dayBuckets.map((d) => (
              <div key={d.label} className="flex flex-1 flex-col items-center gap-1">
                <span className="text-[10px] text-foreground/50">{d.value}</span>
                <div
                  className="w-full rounded-t-sm bg-accent"
                  style={{ height: `${Math.max(3, (d.value / maxDay) * 110)}px` }}
                />
                <span className="text-[9px] text-foreground/40">{d.label}</span>
              </div>
            ))}
          </div>
          {jobIds.length === 0 && (
            <p className="mt-3 text-xs text-foreground/40">No jobs posted yet, so there&apos;s nothing to chart.</p>
          )}
        </div>

        <div className="flex flex-col gap-3">
          <div className="rounded-xl border border-black/[0.06] bg-white p-4 shadow-sm">
            <p className="text-sm font-semibold">Plan &amp; billing</p>
            <span className="mt-2 inline-block rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-bold text-accent uppercase">
              Preview
            </span>
            <p className="mt-2 text-xs text-foreground/60">
              Paid plans and self-serve sponsored boosts aren&apos;t live yet — posting and
              featuring a job both happen by emailing us today.
            </p>
            <a
              href="mailto:help@remotelyjobs.example?subject=Sponsored%20post%20or%20plan%20question"
              className="mt-3 block rounded-full border border-black/10 px-3 py-2 text-center text-xs font-semibold hover:bg-black/[0.03]"
            >
              Ask about plans
            </a>
          </div>
        </div>
      </div>

      <div id="applicants" className="scroll-mt-20 rounded-xl border border-black/[0.06] bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold">
            Applicants{topJobTitle ? ` · ${topJobTitle}` : ""}
          </h2>
          <p className="text-xs text-foreground/50">
            Use applicant details only for hiring this role. They&apos;re deleted 12 months after the job closes.
          </p>
        </div>
        {topJobId ? (
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {STATUS_COLUMNS.map((col) => {
              const items = topJobApplicants.filter((a) => bucketFor(a.status) === col.key);
              return (
                <div key={col.key} className="rounded-lg border border-black/[0.06] p-3">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-foreground/70">
                    <span className={`h-1.5 w-1.5 rounded-full ${col.dot}`} />
                    {col.label}
                    <span className="ml-auto text-foreground/40">{items.length}</span>
                  </p>
                  <div className="mt-2 flex flex-col gap-2">
                    {items.slice(0, 2).map((a) => {
                      const p = Array.isArray(a.profiles) ? a.profiles[0] : a.profiles;
                      const name = p?.full_name ?? "Applicant";
                      return (
                        <div key={a.id} className="flex items-center gap-2">
                          <span
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold text-white ${avatarColor(name)}`}
                          >
                            {initials(name)}
                          </span>
                          <span className="min-w-0 text-xs">
                            <span className="block truncate font-medium">{name}</span>
                            <span className="block text-foreground/40">
                              {new Date(a.submitted_at).toLocaleDateString()}
                            </span>
                          </span>
                        </div>
                      );
                    })}
                    {items.length === 0 && <p className="text-xs text-foreground/30">—</p>}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="mt-3 text-sm text-foreground/60">No applicants yet.</p>
        )}
        <p className="mt-3 text-xs text-foreground/40">
          We don&apos;t have a real match-score or Interview/Hired stage yet — statuses above are
          exactly what&apos;s tracked today.
        </p>
      </div>

      <div id="job-posts" className="scroll-mt-20 rounded-xl border border-black/[0.06] bg-white p-5 shadow-sm">
        <h2 className="text-sm font-semibold">My job posts</h2>
        {jobNeedingSalary && (
          <div className="mt-3 rounded-md border border-amber-600/20 bg-amber-50 px-3 py-2 text-xs text-amber-900">
            <strong>{jobNeedingSalary.title}</strong> doesn&apos;t have a salary range. Posts with
            one tend to get more applies.
          </div>
        )}
        {(jobs ?? []).length === 0 ? (
          <p className="mt-4 text-sm text-foreground/60">
            No job posts yet. Posting isn&apos;t self-serve yet —{" "}
            <Link href="/contact" className="text-accent hover:underline">
              contact us
            </Link>{" "}
            to get one listed.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-xs uppercase tracking-wide text-foreground/40">
                  <th className="pb-2 pr-4 font-medium">Job</th>
                  <th className="pb-2 pr-4 font-medium">Status</th>
                  <th className="pb-2 pr-4 font-medium">Views</th>
                  <th className="pb-2 pr-4 font-medium">Applicants</th>
                  <th className="pb-2 font-medium">Expires</th>
                </tr>
              </thead>
              <tbody>
                {jobs?.map((j) => (
                  <tr key={j.id} className="border-t border-black/[0.04]">
                    <td className="py-3 pr-4">
                      <Link href={`/jobs/${j.id}`} className="font-medium hover:text-accent">
                        {j.title}
                      </Link>
                      <p className="text-xs text-foreground/50">
                        {j.region_restriction || "Worldwide"} · {j.location_type}
                      </p>
                    </td>
                    <td className="py-3 pr-4 capitalize">{j.status}</td>
                    <td className="py-3 pr-4">{j.view_count}</td>
                    <td className="py-3 pr-4">{j.applications?.[0]?.count ?? 0}</td>
                    <td className="py-3 whitespace-nowrap text-foreground/70">
                      {j.expires_at ? new Date(j.expires_at).toLocaleDateString() : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="mt-3 text-xs text-foreground/40">
          Editing or boosting a post isn&apos;t self-serve yet —{" "}
          <a href="mailto:help@remotelyjobs.example?subject=Job%20post%20change%20request" className="text-accent hover:underline">
            email us
          </a>{" "}
          with any changes.
        </p>
      </div>
    </div>
  );
}
