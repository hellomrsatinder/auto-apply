import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin";
import { getAdsReadiness } from "@/lib/admin/adsReadiness";
import StackedBarChart from "@/components/dashboard/StackedBarChart";
import QuickUserRow from "./QuickUserRow";
import FraudAlertActions from "./FraudAlertActions";

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
      <path d={d} />
    </svg>
  );
}

const ICONS = {
  users: "M7 9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM2 17c0-2.8 2.2-5 5-5s5 2.2 5 5M14 9a2.2 2.2 0 1 0 0-4.4M18 17c0-2.3-1.6-4.2-4-4.8",
  check: "M10 2 3 5v5c0 4 3 6.5 7 8 4-1.5 7-4 7-8V5l-7-3ZM7.5 10l1.8 1.8L13 8",
  alert: "M10 2 3 5v5c0 4 3 6.5 7 8 4-1.5 7-4 7-8V5l-7-3ZM10 7v4M10 13.5h.01",
  dollar: "M10 2v16M13.5 5.5c0-1.4-1.6-2.5-3.5-2.5S6.5 4.1 6.5 5.5 8.1 8 10 8s3.5 1.1 3.5 2.5-1.6 2.5-3.5 2.5-3.5-1.1-3.5-2.5",
  eye: "M2 10s3-6 8-6 8 6 8 6-3 6-8 6-8-6-8-6ZM10 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
};

const STATUS_COLOR: Record<string, string> = {
  healthy: "bg-success-bg text-success-foreground",
  degraded: "bg-warning-bg text-warning-foreground",
  down: "bg-danger-bg text-danger-foreground",
};

const PERIODS = [
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
  { value: "90d", label: "Last 90 days" },
  { value: "12m", label: "Last 12 months" },
  { value: "all", label: "All time" },
  { value: "custom", label: "Custom range" },
] as const;
type Period = (typeof PERIODS)[number]["value"];

const REPORT_STATUSES = [
  { value: "open", label: "Open" },
  { value: "resolved", label: "Resolved" },
  { value: "dismissed", label: "Dismissed" },
  { value: "all", label: "All statuses" },
] as const;

const REPORT_STATUS_STYLE: Record<string, { bg: string; text: string }> = {
  open: { bg: "bg-danger-bg", text: "text-danger-foreground" },
  resolved: { bg: "bg-success-bg", text: "text-success-foreground" },
  dismissed: { bg: "bg-slate-100", text: "text-slate-600" },
};

function getPeriodRange(period: Period, from?: string, to?: string): { start: Date | null; end: Date | null } {
  if (period === "custom") {
    const start = from ? new Date(from) : null;
    const end = to ? new Date(`${to}T23:59:59`) : null;
    return {
      start: start && !isNaN(start.getTime()) ? start : null,
      end: end && !isNaN(end.getTime()) ? end : null,
    };
  }
  if (period === "all") return { start: null, end: null };
  const d = new Date();
  if (period === "7d") d.setDate(d.getDate() - 7);
  else if (period === "90d") d.setDate(d.getDate() - 90);
  else if (period === "12m") d.setMonth(d.getMonth() - 12);
  else d.setDate(d.getDate() - 30);
  return { start: d, end: null };
}

function daySpan(start: Date | null, end: Date | null) {
  if (!start) return Infinity;
  return ((end ?? new Date()).getTime() - start.getTime()) / 86_400_000;
}

function bucketLabel(date: Date, spanDays: number) {
  if (spanDays <= 31) {
    return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  }
  return date.toLocaleDateString(undefined, { month: "short", year: "numeric" });
}

function formatPeriodLabel(period: Period, start: Date | null, end: Date | null) {
  if (period !== "custom") return PERIODS.find((p) => p.value === period)!.label.toLowerCase();
  if (!start && !end) return "a custom range";
  const fmt = (d: Date) => d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  if (start && end) return `${fmt(start)} – ${fmt(end)}`;
  if (start) return `since ${fmt(start)}`;
  return `through ${fmt(end!)}`;
}

function formatCents(cents: number) {
  return `$${(cents / 100).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

export default async function AdminOverviewPage({
  searchParams,
}: {
  searchParams: Promise<{ period?: string; reportStatus?: string; from?: string; to?: string }>;
}) {
  const params = await searchParams;
  const period: Period = PERIODS.some((p) => p.value === params.period) ? (params.period as Period) : "30d";
  const reportStatus = REPORT_STATUSES.some((s) => s.value === params.reportStatus) ? params.reportStatus! : "open";
  const { start: periodStart, end: periodEnd } = getPeriodRange(period, params.from, params.to);
  const periodLabel = formatPeriodLabel(period, periodStart, periodEnd);

  const supabase = createAdminClient();

  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);

  let jobsActiveInPeriodQuery = supabase.from("jobs").select("*", { count: "exact", head: true }).eq("status", "active");
  let jobsFlaggedInPeriodQuery = supabase.from("jobs").select("*", { count: "exact", head: true }).eq("status", "flagged");
  if (periodStart) {
    jobsActiveInPeriodQuery = jobsActiveInPeriodQuery.gte("created_at", periodStart.toISOString());
    jobsFlaggedInPeriodQuery = jobsFlaggedInPeriodQuery.gte("created_at", periodStart.toISOString());
  }
  if (periodEnd) {
    jobsActiveInPeriodQuery = jobsActiveInPeriodQuery.lte("created_at", periodEnd.toISOString());
    jobsFlaggedInPeriodQuery = jobsFlaggedInPeriodQuery.lte("created_at", periodEnd.toISOString());
  }

  let reportsQuery = supabase
    .from("reports")
    .select("id, entity_type, entity_id, reason, status, created_at")
    .order("created_at", { ascending: false })
    .limit(5);
  if (reportStatus !== "all") reportsQuery = reportsQuery.eq("status", reportStatus);
  if (periodStart) reportsQuery = reportsQuery.gte("created_at", periodStart.toISOString());
  if (periodEnd) reportsQuery = reportsQuery.lte("created_at", periodEnd.toISOString());

  const [
    jobSeekers,
    hiringPersons,
    jobsManagers,
    bloggers,
    superAdmins,
    jobsActive,
    jobsActiveInPeriod,
    jobsFlaggedInPeriod,
    activeSubs,
    revenueEntries,
    duplicateCandidates,
    { data: reportRows },
    { data: needsAttention },
    totalJobViews,
  ] = await Promise.all([
    supabase.from("profiles").select("*", { count: "exact", head: true }).eq("role", "job_seeker"),
    supabase.from("profiles").select("*", { count: "exact", head: true }).eq("role", "hiring_person"),
    supabase.from("profiles").select("*", { count: "exact", head: true }).eq("role", "jobs_manager"),
    supabase.from("profiles").select("*", { count: "exact", head: true }).eq("role", "blogger"),
    supabase.from("profiles").select("*", { count: "exact", head: true }).eq("role", "super_admin"),
    supabase.from("jobs").select("*", { count: "exact", head: true }).eq("status", "active"),
    jobsActiveInPeriodQuery,
    jobsFlaggedInPeriodQuery,
    supabase.from("subscriptions").select("id, plan:plans(price_cents)").eq("status", "active"),
    supabase
      .from("ad_revenue_entries")
      .select("amount_cents, period_end")
      .order("period_end", { ascending: false })
      .limit(200),
    supabase.rpc("find_duplicate_candidates"),
    reportsQuery,
    supabase
      .from("profiles")
      .select("id, full_name, company:companies!inner(id, name, verification_status)")
      .eq("role", "hiring_person")
      .eq("company.verification_status", "pending")
      .limit(3),
    supabase.rpc("total_job_views"),
  ]);

  const { data: sourceRows } = await supabase
    .from("sources")
    .select("name, type, last_run_at, status, last_run_stats")
    .order("name")
    .limit(5);

  const mrrCents = (activeSubs.data ?? []).reduce((sum, s) => {
    const plan = Array.isArray(s.plan) ? s.plan[0] : s.plan;
    return sum + (plan?.price_cents ?? 0);
  }, 0);

  const adRevenueThisMonth = (revenueEntries.data ?? [])
    .filter((e) => new Date(e.period_end) >= monthStart)
    .reduce((sum, e) => sum + e.amount_cents, 0);

  const periodEntries = (revenueEntries.data ?? []).filter((e) => {
    const d = new Date(e.period_end);
    if (periodStart && d < periodStart) return false;
    if (periodEnd && d > periodEnd) return false;
    return true;
  });
  const sortedEntries = [...periodEntries].sort(
    (a, b) => new Date(a.period_end).getTime() - new Date(b.period_end).getTime(),
  );
  const spanDays = daySpan(periodStart, periodEnd);
  const bucketMap = new Map<string, number>();
  for (const e of sortedEntries) {
    const key = bucketLabel(new Date(e.period_end), spanDays);
    bucketMap.set(key, (bucketMap.get(key) ?? 0) + e.amount_cents);
  }
  const maxBuckets = spanDays <= 7 ? 7 : spanDays <= 31 ? 12 : spanDays <= 120 ? 13 : 12;
  const buckets = [...bucketMap.entries()].slice(-maxBuckets);
  const chartData = buckets.length > 0
    ? buckets.map(([label, adCents]) => ({ label, values: [mrrCents / 100, adCents / 100] }))
    : [{ label: "No data", values: [mrrCents / 100, 0] }];

  const jobIds = (reportRows ?? []).filter((r) => r.entity_type === "job").map((r) => r.entity_id);
  const companyIds = (reportRows ?? []).filter((r) => r.entity_type === "company").map((r) => r.entity_id);
  const [{ data: reportedJobs }, { data: reportedCompanies }] = await Promise.all([
    jobIds.length ? supabase.from("jobs").select("id, title, company_name").in("id", jobIds) : Promise.resolve({ data: [] as { id: string; title: string; company_name: string }[] }),
    companyIds.length ? supabase.from("companies").select("id, name").in("id", companyIds) : Promise.resolve({ data: [] as { id: string; name: string }[] }),
  ]);
  const jobTitleById = new Map((reportedJobs ?? []).map((j) => [j.id, `${j.title} — ${j.company_name}`]));
  const companyNameById = new Map((reportedCompanies ?? []).map((c) => [c.id, c.name]));

  const { checklist: adsChecklist, doneCount: adsDoneCount } = await getAdsReadiness();

  type PendingHiringPerson = { id: string; full_name: string | null; company: { id: string; name: string } | { id: string; name: string }[] | null };
  const pendingRows = await Promise.all(
    ((needsAttention ?? []) as unknown as PendingHiringPerson[]).map(async (p) => {
      const company = Array.isArray(p.company) ? p.company[0] : p.company;
      const { data: authUser } = await supabase.auth.admin.getUserById(p.id);
      return {
        id: p.id,
        email: authUser?.user?.email ?? "",
        companyId: company?.id ?? null,
        companyName: company?.name ?? p.full_name ?? "Unknown",
      };
    }),
  );

  const scamRate = jobsActiveInPeriod.count
    ? ((jobsFlaggedInPeriod.count ?? 0) / jobsActiveInPeriod.count) * 100
    : 0;

  const cards = [
    { label: "Revenue this month", value: formatCents(mrrCents + adRevenueThisMonth), icon: ICONS.dollar, filled: true },
    { label: "Paying job seekers", value: String(activeSubs.data?.length ?? 0), icon: ICONS.users },
    { label: "Live jobs", value: String(jobsActive.count ?? 0), icon: ICONS.check },
    { label: "Scam rate, new posts", value: `${scamRate.toFixed(1)}%`, icon: ICONS.alert },
    { label: "Total job views", value: Number(totalJobViews.data ?? 0).toLocaleString(), icon: ICONS.eye, filled: true },
    { label: "Signed-up job seekers", value: String(jobSeekers.count ?? 0), icon: ICONS.users },
    { label: "Signed-up hiring companies", value: String(hiringPersons.count ?? 0), icon: ICONS.users },
  ];

  const staffCount = (jobsManagers.count ?? 0) + (bloggers.count ?? 0) + (superAdmins.count ?? 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Platform overview</h1>
        <p className="text-sm text-foreground/60">
          Scam rate and revenue trend below reflect {periodLabel} · all figures update on each page load
        </p>
      </div>

      <form
        method="get"
        className="animate-fade-in-up flex flex-col gap-3 rounded-xl border border-black/[0.06] bg-white p-4 shadow-sm sm:flex-row sm:flex-wrap sm:items-end"
      >
        <input type="hidden" name="reportStatus" value={reportStatus} />
        <div>
          <label className="mb-1 block text-xs font-medium text-foreground/50" htmlFor="overview-period">
            Period
          </label>
          <select
            id="overview-period"
            name="period"
            defaultValue={period}
            className="w-44 rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
          >
            {PERIODS.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-foreground/50" htmlFor="overview-from">
            From
          </label>
          <input
            id="overview-from"
            type="date"
            name="from"
            defaultValue={params.from ?? ""}
            className="rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-foreground/50" htmlFor="overview-to">
            To
          </label>
          <input
            id="overview-to"
            type="date"
            name="to"
            defaultValue={params.to ?? ""}
            className="rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover hover:shadow"
        >
          Apply filters
        </button>
        <p className="w-full text-xs text-foreground/40 sm:w-auto sm:flex-1 sm:self-center">
          From/To only apply when Period is set to Custom range.
        </p>
      </form>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className={`animate-fade-in-up rounded-xl p-4 shadow-sm ${card.filled ? "bg-accent text-white" : "border border-black/[0.06] bg-white"}`}
          >
            <div className="flex items-center justify-between">
              <p className="text-2xl font-semibold tracking-tight">{card.value}</p>
              <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${card.filled ? "bg-white/15 text-white" : "bg-accent-soft text-accent"}`}>
                <Icon d={card.icon} />
              </span>
            </div>
            <p className={`mt-1 text-sm ${card.filled ? "text-white/80" : "text-foreground/60"}`}>{card.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_320px]">
        <div className="animate-fade-in-up rounded-xl border border-black/[0.06] bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-foreground/80">Revenue by stream</h2>
            <Link href="/admin/revenue" className="text-xs font-medium text-accent hover:underline">
              Details →
            </Link>
          </div>
          <p className="mt-1 text-xs text-foreground/50">Ad revenue bucketed over {periodLabel}; subscriptions shown flat at the current MRR</p>
          <div className="mt-4">
            <StackedBarChart data={chartData} series={["Seeker subscriptions", "Ads"]} formatValue={(v) => `$${v.toLocaleString()}`} />
          </div>
        </div>

        <div className="animate-fade-in-up rounded-xl border border-black/[0.06] bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-foreground/80">AdSense readiness</h2>
            <Link href="/admin/ads-consent" className="text-xs font-medium text-accent hover:underline">
              Ads &amp; consent →
            </Link>
          </div>
          <p className="mt-1 text-xs text-foreground/50">{adsDoneCount} of {adsChecklist.length} done before applying</p>
          <ul className="mt-3 space-y-3">
            {adsChecklist.map((c) => (
              <li key={c.label} className="flex items-start gap-2 text-sm">
                <span className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] ${c.done ? "bg-success-bg text-success-foreground" : "bg-warning-bg text-warning-foreground"}`}>
                  {c.done ? "✓" : "!"}
                </span>
                <div>
                  <p className="font-medium leading-tight">{c.label}</p>
                  <p className="text-xs text-foreground/50">{c.detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="animate-fade-in-up rounded-xl border border-black/[0.06] bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-foreground/80">Job source health</h2>
            <Link href="/admin/sources" className="text-xs font-medium text-accent hover:underline">
              All sources →
            </Link>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-xs uppercase tracking-wide text-foreground/40">
                  <th className="pb-2 pr-3 font-medium">Source</th>
                  <th className="pb-2 pr-3 font-medium">Method</th>
                  <th className="pb-2 pr-3 font-medium">Last run</th>
                  <th className="pb-2 pr-3 font-medium">Jobs</th>
                  <th className="pb-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {(sourceRows ?? []).map((s) => (
                  <tr key={s.name} className="border-t border-black/[0.04]">
                    <td className="py-2 pr-3 font-medium">{s.name}</td>
                    <td className="py-2 pr-3 text-foreground/60">{s.type === "rss" ? "RSS feed" : s.type === "api" ? "API" : "Scraper"}</td>
                    <td className="py-2 pr-3 text-foreground/60 whitespace-nowrap">{s.last_run_at ? new Date(s.last_run_at).toLocaleTimeString() : "never"}</td>
                    <td className="py-2 pr-3 text-foreground/60">{s.last_run_stats?.fetched ?? "—"}</td>
                    <td className="py-2">
                      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_COLOR[s.status] ?? "bg-slate-100 text-slate-600"}`}>{s.status}</span>
                    </td>
                  </tr>
                ))}
                {(sourceRows ?? []).length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-4 text-center text-foreground/60">No sources connected yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="animate-fade-in-up rounded-xl border border-black/[0.06] bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-foreground/80">Fraud &amp; spam alerts</h2>
            <div className="flex items-center gap-2">
              <form method="get" className="flex items-center gap-1.5">
                <input type="hidden" name="period" value={period} />
                <input type="hidden" name="from" value={params.from ?? ""} />
                <input type="hidden" name="to" value={params.to ?? ""} />
                <select
                  name="reportStatus"
                  defaultValue={reportStatus}
                  className="rounded-md border border-black/10 bg-white px-2 py-1 text-xs transition-colors focus:border-accent focus:outline-none"
                >
                  {REPORT_STATUSES.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="rounded-md border border-black/10 bg-white px-2 py-1 text-xs font-medium transition-colors hover:bg-black/[0.03]"
                >
                  Go
                </button>
              </form>
              <Link href="/admin/moderation" className="text-xs font-medium text-accent hover:underline">
                All reports →
              </Link>
            </div>
          </div>
          <div className="mt-4 space-y-3">
            {(reportRows ?? []).map((r) => {
              const style = REPORT_STATUS_STYLE[r.status] ?? { bg: "bg-slate-50", text: "text-foreground" };
              return (
                <div key={r.id} className={`rounded-lg p-3 text-sm ${style.bg}`}>
                  <div className="flex items-start justify-between gap-2">
                    <p className={`font-medium ${style.text}`}>
                      {r.entity_type === "job" ? jobTitleById.get(r.entity_id) ?? "Unknown job" : companyNameById.get(r.entity_id) ?? "Unknown company"}
                    </p>
                    <span className="shrink-0 text-xs text-foreground/50">{new Date(r.created_at).toLocaleDateString()}</span>
                  </div>
                  <p className="mt-0.5 text-foreground/70">{r.reason}</p>
                  {r.status === "open" && <FraudAlertActions entityType={r.entity_type} entityId={r.entity_id} />}
                </div>
              );
            })}
            {(reportRows ?? []).length === 0 && (
              <p className="text-sm text-foreground/60">
                No {reportStatus === "all" ? "" : `${reportStatus} `}reports for {periodLabel}.
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="animate-fade-in-up rounded-xl border border-black/[0.06] bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-foreground/80">Users &amp; roles</h2>
            <Link href="/admin/users" className="text-xs font-medium text-accent hover:underline">
              Manage users &amp; roles →
            </Link>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
            <div><p className="text-xl font-semibold">{jobSeekers.count ?? 0}</p><p className="text-foreground/60">Job seekers</p></div>
            <div><p className="text-xl font-semibold">{hiringPersons.count ?? 0}</p><p className="text-foreground/60">Hiring persons</p></div>
            <div><p className="text-xl font-semibold">{staffCount}</p><p className="text-foreground/60">Staff</p></div>
            <div><p className="text-xl font-semibold">{superAdmins.count ?? 0}</p><p className="text-foreground/60">Super admins</p></div>
          </div>
          {pendingRows.length > 0 && (
            <div className="mt-4 space-y-2 border-t border-black/[0.06] pt-4">
              {pendingRows.map((p) => (
                <div key={p.id} className="flex items-center justify-between gap-2 text-sm">
                  <div>
                    <p className="font-medium">{p.companyName}</p>
                    <span className="rounded-full bg-warning-bg px-2 py-0.5 text-xs font-medium text-warning-foreground">Verification pending</span>
                  </div>
                  <QuickUserRow id={p.id} email={p.email} companyId={p.companyId} needsVerification />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="animate-fade-in-up rounded-xl border border-black/[0.06] bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-foreground/80">Duplicate rules</h2>
            <Link href="/admin/duplicates" className="text-xs font-medium text-accent hover:underline">
              Edit →
            </Link>
          </div>
          <p className="mt-3 text-2xl font-semibold tracking-tight">{duplicateCandidates.data?.length ?? 0}</p>
          <p className="text-sm text-foreground/60">Duplicate candidates found right now</p>
          <p className="mt-4 text-sm text-foreground/70">
            Jobs match when they&apos;re from the same company with a similar title (trigram
            similarity above 45%). Matches are queued for a jobs manager to confirm — nothing
            merges automatically yet.
          </p>
        </div>
      </div>
    </div>
  );
}
