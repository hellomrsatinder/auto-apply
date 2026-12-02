import { createAdminClient } from "@/lib/supabase/admin";
import AddRevenueForm from "./AddRevenueForm";

export const metadata = { title: "Admin · Revenue" };

function formatCents(cents: number) {
  return `$${(cents / 100).toFixed(2)}`;
}

export default async function RevenuePage() {
  const supabase = createAdminClient();

  const [{ data: subs }, { count: featuredCount }, { data: entries }] = await Promise.all([
    supabase
      .from("subscriptions")
      .select("id, plan:plans(price_cents)")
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
  ]);

  const mrrCents = (subs ?? []).reduce((sum, s) => {
    const plan = Array.isArray(s.plan) ? s.plan[0] : s.plan;
    return sum + (plan?.price_cents ?? 0);
  }, 0);

  const adRevenueCents = (entries ?? []).reduce((sum, e) => sum + e.amount_cents, 0);

  return (
    <div className="space-y-10">
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-black/10 p-4 dark:border-white/10">
          <p className="text-2xl font-semibold">{formatCents(mrrCents)}</p>
          <p className="text-sm text-foreground/60">MRR from active subscriptions</p>
        </div>
        <div className="rounded-lg border border-black/10 p-4 dark:border-white/10">
          <p className="text-2xl font-semibold">{featuredCount ?? 0}</p>
          <p className="text-sm text-foreground/60">
            Active featured listings (billing not wired up yet)
          </p>
        </div>
        <div className="rounded-lg border border-black/10 p-4 dark:border-white/10">
          <p className="text-2xl font-semibold">{formatCents(adRevenueCents)}</p>
          <p className="text-sm text-foreground/60">Ad revenue logged (manual ledger below)</p>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-semibold">Ad revenue ledger</h2>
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
              className="flex items-center justify-between rounded-lg border border-black/10 p-3 text-sm dark:border-white/10"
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
