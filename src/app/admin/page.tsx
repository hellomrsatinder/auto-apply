import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentUser } from "@/lib/supabase/currentUser";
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
};

const STATUS_COLOR: Record<string, string> = {
  healthy: "bg-success-bg text-success-foreground",
  degraded: "bg-warning-bg text-warning-foreground",
  down: "bg-danger-bg text-danger-foreground",
};

function formatCents(cents: number) {
  return `$${(cents / 100).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

function initials(name: string) {
  return name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
}

export default async function AdminOverviewPage() {
  const supabase = createAdminClient();
  const { user } = await getCurrentUser();

  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);

  const [
    jobSeekers,
    hiringPersons,
    jobsManagers,
    bloggers,
    superAdmins,
    jobsActive,
    jobsFlagged,
    activeSubs,
    revenueEntries,
    duplicateCandidates,
    { data: openReportRows },
    { data: needsAttention },
    { data: adminProfile },
  ] = await Promise.all([
    supabase.from("profiles").select("*", { count: "exact", head: true }).eq("role", "job_seeker"),
    supabase.from("profiles").select("*", { count: "exact", head: true }).eq("role", "hiring_person"),
    supabase.from("profiles").select("*", { count: "exact", head: true }).eq("role", "jobs_manager"),
    supabase.from("profiles").select("*", { count: "exact", head: true }).eq("role", "blogger"),
    supabase.from("profiles").select("*", { count: "exact", head: true }).eq("role", "super_admin"),
    supabase.from("jobs").select("*", { count: "exact", head: true }).eq("status", "active"),
    supabase.from("jobs").select("*", { count: "exact", head: true }).eq("status", "flagged"),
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
    supabase
      .from("profiles")
      .select("id, full_name, company:companies!inner(id, name, verification_status)")
      .eq("role", "hiring_person")
      .eq("company.verification_status", "pending")
      .limit(3),
    user ? supabase.from("profiles").select("full_name").eq("id", user.id).single() : Promise.resolve({ data: null }),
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

  const monthlyAdRevenue = new Map<string, number>();
  for (const e of revenueEntries.data ?? []) {
    const key = new Date(e.period_end).toLocaleDateString(undefined, { month: "short" });
    monthlyAdRevenue.set(key, (monthlyAdRevenue.get(key) ?? 0) + e.amount_cents);
  }
  const months = [...monthlyAdRevenue.entries()].slice(-6);
  const chartData = months.length > 0
    ? months.map(([label, adCents]) => ({ label, values: [mrrCents / 100, adCents / 100] }))
    : [{ label: "This month", values: [mrrCents / 100, adRevenueThisMonth / 100] }];

  const jobIds = (openReportRows ?? []).filter((r) => r.entity_type === "job").map((r) => r.entity_id);
  const companyIds = (openReportRows ?? []).filter((r) => r.entity_type === "company").map((r) => r.entity_id);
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

  const scamRate = jobsActive.count ? ((jobsFlagged.count ?? 0) / jobsActive.count) * 100 : 0;

  const cards = [
    { label: "Revenue this month", value: formatCents(mrrCents + adRevenueThisMonth), icon: ICONS.dollar, filled: true },
    { label: "Paying job seekers", value: String(activeSubs.data?.length ?? 0), icon: ICONS.users },
    { label: "Live jobs", value: String(jobsActive.count ?? 0), icon: ICONS.check },
    { label: "Scam rate, new posts", value: `${scamRate.toFixed(1)}%`, icon: ICONS.alert },
  ];

  const staffCount = (jobsManagers.count ?? 0) + (bloggers.count ?? 0) + (superAdmins.count ?? 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Platform overview</h1>
          <p className="text-sm text-foreground/60">
            {new Date().toLocaleDateString(undefined, { month: "long", year: "numeric" })} · all figures update on
            each page load
          </p>
        </div>
        {user && (
          <div className="flex items-center gap-3 rounded-xl bg-white px-3 py-2 shadow-sm">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent text-sm font-semibold text-white">
              {initials(adminProfile?.full_name ?? user.email ?? "A")}
            </span>
            <div className="text-sm">
              <p className="font-medium leading-tight">{adminProfile?.full_name ?? user.email}</p>
              <p className="text-foreground/50">Super admin</p>
            </div>
          </div>
        )}
      </div>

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
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-foreground/80">Fraud &amp; spam alerts</h2>
            <Link href="/admin/moderation" className="text-xs font-medium text-accent hover:underline">
              All reports →
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {(openReportRows ?? []).map((r) => (
              <div key={r.id} className="rounded-lg bg-danger-bg p-3 text-sm">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-medium text-danger-foreground">
                    {r.entity_type === "job" ? jobTitleById.get(r.entity_id) ?? "Unknown job" : companyNameById.get(r.entity_id) ?? "Unknown company"}
                  </p>
                  <span className="shrink-0 text-xs text-foreground/50">{new Date(r.created_at).toLocaleDateString()}</span>
                </div>
                <p className="mt-0.5 text-foreground/70">{r.reason}</p>
                <FraudAlertActions entityType={r.entity_type} entityId={r.entity_id} />
              </div>
            ))}
            {(openReportRows ?? []).length === 0 && <p className="text-sm text-foreground/60">No open reports.</p>}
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
