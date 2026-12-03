import { createAdminClient } from "@/lib/supabase/admin";
import AddRevenueForm from "./AddRevenueForm";
import BarChart from "@/components/dashboard/BarChart";

export const metadata = { title: "Admin · Revenue" };

function formatCents(cents: number) {
  return `$${(cents / 100).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export default async function RevenuePage() {
  const supabase = createAdminClient();

  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);

  const [{ data: subs }, { count: featuredCount }, { data: entries }, { data: plans }] = await Promise.all([
    supabase
      .from("subscriptions")
      .select("id, job_seeker_id, plan_id, status, plan:plans(id, name, price_cents)")
      .eq("status", "active"),
    supabase
      .from("jobs")
      .select("*", { count: "exact", head: true })
      .eq("is_featured", true)
      .or(`featured_until.gt.${new Date().toISOString()},featured_until.is.null`),
    supabase
      .from("ad_revenue_entries")
      .select("id, amount_cents, source, period_start, period_end, note, created_at")
      .order("period_end", { ascending: false })
      .limit(50),
    supabase.from("plans").select("id, name, price_cents, billing_cycle").order("price_cents"),
  ]);

  const mrrCents = (subs ?? []).reduce((sum, s) => {
    const plan = Array.isArray(s.plan) ? s.plan[0] : s.plan;
    return sum + (plan?.price_cents ?? 0);
  }, 0);

  const adRevenueCents = (entries ?? []).reduce((sum, e) => sum + e.amount_cents, 0);
  const adRevenueThisMonth = (entries ?? [])
    .filter((e) => new Date(e.period_end) >= monthStart)
    .reduce((sum, e) => sum + e.amount_cents, 0);

  const monthlyTotals = new Map<string, number>();
  for (const e of entries ?? []) {
    const key = new Date(e.period_end).toLocaleDateString(undefined, { month: "short" });
    monthlyTotals.set(key, (monthlyTotals.get(key) ?? 0) + e.amount_cents);
  }
  const chartData = [...monthlyTotals.entries()].slice(-6).map(([label, cents]) => ({
    label,
    value: cents / 100,
  }));

  const subsByPlan = new Map<string, number>();
  for (const s of subs ?? []) subsByPlan.set(s.plan_id, (subsByPlan.get(s.plan_id) ?? 0) + 1);

  const bySource = new Map<string, number>();
  for (const e of entries ?? []) bySource.set(e.source, (bySource.get(e.source) ?? 0) + e.amount_cents);

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm text-foreground/50">Overview / Revenue</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">Revenue</h1>
      </div>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <div className="animate-fade-in-up rounded-xl bg-accent p-4 text-white shadow-sm">
          <p className="text-2xl font-semibold tracking-tight">{formatCents(mrrCents + adRevenueThisMonth)}</p>
          <p className="text-sm text-white/80">Total this month</p>
        </div>
        <div style={{ animationDelay: "60ms" }} className="animate-fade-in-up rounded-xl border border-black/[0.06] bg-white p-4 shadow-sm">
          <p className="text-2xl font-semibold tracking-tight">{formatCents(mrrCents)}</p>
          <p className="text-sm text-foreground/60">Job seeker subscriptions (MRR)</p>
        </div>
        <div style={{ animationDelay: "120ms" }} className="animate-fade-in-up rounded-xl border border-black/[0.06] bg-white p-4 shadow-sm">
          <p className="text-2xl font-semibold tracking-tight">{formatCents(adRevenueCents)}</p>
          <p className="text-sm text-foreground/60">Ad revenue logged, all time</p>
        </div>
        <div style={{ animationDelay: "180ms" }} className="animate-fade-in-up rounded-xl border border-black/[0.06] bg-white p-4 shadow-sm">
          <p className="text-2xl font-semibold tracking-tight">{featuredCount ?? 0}</p>
          <p className="text-sm text-foreground/60">Active featured listings</p>
        </div>
      </section>

      <section className="animate-fade-in-up rounded-xl border border-black/[0.06] bg-white p-6 shadow-sm">
        <h2 className="text-sm font-semibold text-foreground/80">Ad revenue by month</h2>
        {chartData.length > 0 ? (
          <div className="mt-5">
            <BarChart data={chartData} formatValue={(v) => `$${v.toLocaleString()}`} />
          </div>
        ) : (
          <p className="mt-4 text-sm text-foreground/60">No entries logged yet — add one below.</p>
        )}
      </section>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="animate-fade-in-up rounded-xl border border-black/[0.06] bg-white p-6 shadow-sm">
          <h2 className="text-sm font-semibold text-foreground/80">Job seeker plans</h2>
          <table className="mt-4 w-full text-left text-sm">
            <thead>
              <tr className="text-xs uppercase tracking-wide text-foreground/40">
                <th className="pb-2 pr-4 font-medium">Plan</th>
                <th className="pb-2 pr-4 font-medium">Price</th>
                <th className="pb-2 pr-4 font-medium">Members</th>
                <th className="pb-2 font-medium">Monthly</th>
              </tr>
            </thead>
            <tbody>
              {(plans ?? []).map((p) => (
                <tr key={p.id} className="border-t border-black/[0.04]">
                  <td className="py-2.5 pr-4 font-medium">
                    {p.name}
                    <span className="block text-xs font-normal text-foreground/50">{p.billing_cycle}</span>
                  </td>
                  <td className="py-2.5 pr-4">{p.price_cents === 0 ? "$0" : formatCents(p.price_cents)}</td>
                  <td className="py-2.5 pr-4">{subsByPlan.get(p.id) ?? 0}</td>
                  <td className="py-2.5">{formatCents(p.price_cents * (subsByPlan.get(p.id) ?? 0))}</td>
                </tr>
              ))}
              {(plans ?? []).length === 0 && (
                <tr>
                  <td colSpan={4} className="py-4 text-center text-foreground/60">
                    No plans configured yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="animate-fade-in-up rounded-xl border border-black/[0.06] bg-white p-6 shadow-sm">
          <h2 className="text-sm font-semibold text-foreground/80">Ad revenue by source</h2>
          <table className="mt-4 w-full text-left text-sm">
            <thead>
              <tr className="text-xs uppercase tracking-wide text-foreground/40">
                <th className="pb-2 pr-4 font-medium">Source</th>
                <th className="pb-2 font-medium">Revenue, all time</th>
              </tr>
            </thead>
            <tbody>
              {[...bySource.entries()].map(([source, cents]) => (
                <tr key={source} className="border-t border-black/[0.04]">
                  <td className="py-2.5 pr-4 font-medium">{source}</td>
                  <td className="py-2.5">{formatCents(cents)}</td>
                </tr>
              ))}
              {bySource.size === 0 && (
                <tr>
                  <td colSpan={2} className="py-4 text-center text-foreground/60">
                    No entries logged yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-semibold tracking-tight">Ad revenue ledger</h2>
        <p className="mt-1 text-sm text-foreground/60">
          No AdSense reporting API is connected yet, so entries here are logged manually from
          the AdSense dashboard. Swap this for an API pull once the site is approved.
        </p>
        <div className="mt-3">
          <AddRevenueForm />
        </div>
        <div className="mt-4 space-y-2">
          {(entries ?? []).map((e) => (
            <div
              key={e.id}
              className="flex items-center justify-between rounded-xl border border-black/[0.06] bg-white p-3 text-sm shadow-sm"
            >
              <div>
                <p className="font-medium">
                  {e.source} · {formatCents(e.amount_cents)}
                </p>
                <p className="text-xs text-foreground/60">
                  {e.period_start} → {e.period_end}
                  {e.note ? ` · ${e.note}` : ""}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
