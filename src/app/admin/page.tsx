import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin";
import DonutChart from "./DonutChart";
import BarChart from "@/components/dashboard/BarChart";

function Icon({ d }: { d: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
    >
      <path d={d} />
    </svg>
  );
}

const ICONS = {
  users: "M7 9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM2 17c0-2.8 2.2-5 5-5s5 2.2 5 5M14 9a2.2 2.2 0 1 0 0-4.4M18 17c0-2.3-1.6-4.2-4-4.8",
  check: "M10 2 3 5v5c0 4 3 6.5 7 8 4-1.5 7-4 7-8V5l-7-3ZM7.5 10l1.8 1.8L13 8",
  alert: "M10 2 3 5v5c0 4 3 6.5 7 8 4-1.5 7-4 7-8V5l-7-3ZM10 7v4M10 13.5h.01",
  dollar: "M10 2v16M13.5 5.5c0-1.4-1.6-2.5-3.5-2.5S6.5 4.1 6.5 5.5 8.1 8 10 8s3.5 1.1 3.5 2.5-1.6 2.5-3.5 2.5-3.5-1.1-3.5-2.5",
};

const STATUS_COLOR: Record<string, string> = {
  healthy: "bg-success-bg text-success-foreground",
  degraded: "bg-warning-bg text-warning-foreground",
  down: "bg-danger-bg text-danger-foreground",
};

function formatCents(cents: number) {
  return `$${(cents / 100).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

export default async function AdminOverviewPage() {
  const supabase = createAdminClient();

  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);

  const [
    jobSeekers,
    hiringPersons,
    staffCount,
    companies,
    jobsActive,
    jobsPending,
    jobsFlagged,
    jobsDuplicate,
    jobsExpired,
    openReports,
    activeSubs,
    revenueEntries,
    duplicateCandidates,
    { data: openReportRows },
  ] = await Promise.all([
    supabase.from("profiles").select("*", { count: "exact", head: true }).eq("role", "job_seeker"),
    supabase.from("profiles").select("*", { count: "exact", head: true }).eq("role", "hiring_person"),
    supabase.from("profiles").select("*", { count: "exact", head: true }).in("role", ["jobs_manager", "blogger", "super_admin"]),
    supabase.from("companies").select("*", { count: "exact", head: true }),
    supabase.from("jobs").select("*", { count: "exact", head: true }).eq("status", "active"),
    supabase.from("jobs").select("*", { count: "exact", head: true }).eq("status", "pending_review"),
    supabase.from("jobs").select("*", { count: "exact", head: true }).eq("status", "flagged"),
    supabase.from("jobs").select("*", { count: "exact", head: true }).eq("status", "duplicate"),
    supabase.from("jobs").select("*", { count: "exact", head: true }).eq("status", "expired"),
    supabase.from("reports").select("*", { count: "exact", head: true }).eq("status", "open"),
    supabase.from("subscriptions").select("id, plan:plans(price_cents)").eq("status", "active"),
    supabase
      .from("ad_revenue_entries")
      .select("amount_cents, period_end")
      .order("period_end", { ascending: false })
      .limit(200),
    supabase.rpc("find_duplicate_candidates"),
    supabase
      .from("reports")
      .select("id, entity_type, entity_id, reason, created_at")
      .eq("status", "open")
      .order("created_at", { ascending: false })
      .limit(3),
  ]);

  const { data: sourceRows } = await supabase
    .from("sources")
    .select("name, status, last_run_at, last_run_stats")
    .order("name")
    .limit(5);

  const mrrCents = (activeSubs.data ?? []).reduce((sum, s) => {
    const plan = Array.isArray(s.plan) ? s.plan[0] : s.plan;
    return sum + (plan?.price_cents ?? 0);
  }, 0);

  const adRevenueThisMonth = (revenueEntries.data ?? [])
    .filter((e) => new Date(e.period_end) >= monthStart)
    .reduce((sum, e) => sum + e.amount_cents, 0);

  const monthlyRevenue = new Map<string, number>();
  for (const e of revenueEntries.data ?? []) {
    const key = new Date(e.period_end).toLocaleDateString(undefined, { month: "short" });
    monthlyRevenue.set(key, (monthlyRevenue.get(key) ?? 0) + e.amount_cents);
  }
  const revenueChart = [...monthlyRevenue.entries()].slice(-6).map(([label, cents]) => ({
    label,
    value: cents / 100,
  }));

  const jobIds = (openReportRows ?? []).filter((r) => r.entity_type === "job").map((r) => r.entity_id);
  const { data: reportedJobs } = jobIds.length
    ? await supabase.from("jobs").select("id, title, company_name").in("id", jobIds)
    : { data: [] as { id: string; title: string; company_name: string }[] };
  const jobTitleById = new Map((reportedJobs ?? []).map((j) => [j.id, `${j.title} — ${j.company_name}`]));

  const cards = [
    { label: "Revenue this month", value: formatCents(mrrCents + adRevenueThisMonth), href: "/admin/revenue", icon: ICONS.dollar, chip: "indigo", filled: true },
    { label: "Paying job seekers", value: String(activeSubs.data?.length ?? 0), href: "/admin/revenue", icon: ICONS.users, chip: "indigo" },
    { label: "Live jobs", value: String(jobsActive.count ?? 0), href: "/admin/duplicates", icon: ICONS.check, chip: "green" },
    { label: "Open reports", value: String(openReports.count ?? 0), href: "/admin/moderation", icon: ICONS.alert, chip: "red" },
  ] as const;

  const statusBreakdown = [
    { key: "active", label: "Active", count: jobsActive.count ?? 0 },
    { key: "pending_review", label: "Pending review", count: jobsPending.count ?? 0 },
    { key: "flagged", label: "Flagged", count: jobsFlagged.count ?? 0 },
    { key: "duplicate", label: "Duplicate", count: jobsDuplicate.count ?? 0 },
    { key: "expired", label: "Expired", count: jobsExpired.count ?? 0 },
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-foreground/60">
          {new Date().toLocaleDateString(undefined, { month: "long", year: "numeric" })} · figures update on
          each page load
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {cards.map((card) => (
          <Link key={card.label} href={card.href}>
            <div
              className={`animate-fade-in-up rounded-xl p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                "filled" in card && card.filled ? "bg-accent text-white" : "border border-black/[0.06] bg-white"
              }`}
            >
              <div className="flex items-center justify-between">
                <p className="text-2xl font-semibold tracking-tight">{card.value}</p>
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                    "filled" in card && card.filled ? "bg-white/15 text-white" : "bg-accent-soft text-accent"
                  }`}
                >
                  <Icon d={card.icon} />
                </span>
              </div>
              <p className={`mt-1 text-sm ${"filled" in card && card.filled ? "text-white/80" : "text-foreground/60"}`}>{card.label}</p>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_320px]">
        <div className="animate-fade-in-up rounded-xl border border-black/[0.06] bg-white p-6 shadow-sm">
          <h2 className="text-sm font-semibold text-foreground/80">Ad revenue by month</h2>
          {revenueChart.length > 0 ? (
            <div className="mt-5">
              <BarChart data={revenueChart} formatValue={(v) => `$${v.toLocaleString()}`} />
            </div>
          ) : (
            <p className="mt-4 text-sm text-foreground/60">
              No ad revenue logged yet. Add entries from{" "}
              <Link href="/admin/revenue" className="text-accent hover:underline">
                Revenue
              </Link>
              .
            </p>
          )}
        </div>

        <div className="animate-fade-in-up rounded-xl border border-black/[0.06] bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-foreground/80">Users &amp; roles</h2>
            <Link href="/admin/users" className="text-xs font-medium text-accent hover:underline">
              Manage →
            </Link>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-xl font-semibold">{jobSeekers.count ?? 0}</p>
              <p className="text-foreground/60">Job seekers</p>
            </div>
            <div>
              <p className="text-xl font-semibold">{hiringPersons.count ?? 0}</p>
              <p className="text-foreground/60">Hiring persons</p>
            </div>
            <div>
              <p className="text-xl font-semibold">{staffCount.count ?? 0}</p>
              <p className="text-foreground/60">Staff</p>
            </div>
            <div>
              <p className="text-xl font-semibold">{companies.count ?? 0}</p>
              <p className="text-foreground/60">Companies</p>
            </div>
          </div>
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
          <div className="mt-4 space-y-3">
            {(sourceRows ?? []).map((s) => (
              <div key={s.name} className="flex items-center justify-between text-sm">
                <div>
                  <p className="font-medium">{s.name}</p>
                  <p className="text-xs text-foreground/50">
                    {s.last_run_at ? `Last run ${new Date(s.last_run_at).toLocaleString()}` : "Never run"}
                  </p>
                </div>
                <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_COLOR[s.status] ?? "bg-slate-100 text-slate-600"}`}>
                  {s.status}
                </span>
              </div>
            ))}
            {(sourceRows ?? []).length === 0 && <p className="text-sm text-foreground/60">No sources connected yet.</p>}
          </div>
        </div>

        <div className="animate-fade-in-up rounded-xl border border-black/[0.06] bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-foreground/80">Open reports</h2>
            <Link href="/admin/moderation" className="text-xs font-medium text-accent hover:underline">
              All reports →
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {(openReportRows ?? []).map((r) => (
              <div key={r.id} className="rounded-lg bg-danger-bg p-3 text-sm">
                <p className="font-medium text-danger-foreground">
                  {r.entity_type === "job" ? jobTitleById.get(r.entity_id) ?? "Unknown job" : "Company report"}
                </p>
                <p className="mt-0.5 text-foreground/70">{r.reason}</p>
              </div>
            ))}
            {(openReportRows ?? []).length === 0 && <p className="text-sm text-foreground/60">No open reports.</p>}
          </div>
        </div>
      </div>

      <div className="animate-fade-in-up rounded-xl border border-black/[0.06] bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-foreground/80">Jobs by status</h2>
          <Link href="/admin/duplicates" className="text-xs font-medium text-accent hover:underline">
            {duplicateCandidates.data?.length ?? 0} duplicate candidates →
          </Link>
        </div>
        <div className="mt-5">
          <DonutChart segments={statusBreakdown} />
        </div>
      </div>
    </div>
  );
}
