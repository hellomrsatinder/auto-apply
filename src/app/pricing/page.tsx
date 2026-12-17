import Link from "next/link";
import DynamicPricingCards, { type PricingPlan } from "@/components/DynamicPricingCards";
import JobAlertsBanner from "@/components/JobAlertsBanner";
import { createClient } from "@/lib/supabase/server";
import { getStripeMode } from "@/lib/stripe";

export const metadata = {
  title: "Pricing for job seekers",
  description: "Simple pricing for job seekers on Remotely Jobs.",
};

// Every row below reflects what an account can actually do today - there is
// no Free/Pro enforcement yet (the plans/billing tables exist but nothing
// assigns or checks them), so every feature that works at all currently
// works the same, unlimited, on every account. Only `preview: true` rows
// are genuinely not built - everything else here is live and testable
// through its real entry point right now, even though the Free/Pro split
// shown is what it would become once billing exists, not what's enforced
// today.
const COMPARE_ROWS: { feature: string; free: string; pro: string; preview?: boolean }[] = [
  { feature: "Search every remote job", free: "✓", pro: "✓" },
  { feature: "Jobs filtered to your country", free: "✓", pro: "✓" },
  { feature: "Quick apply (you confirm each)", free: "✓", pro: "✓" },
  { feature: "Job alerts", free: "Unlimited for now", pro: "Unlimited for now" },
  { feature: "Match score per job", free: "Unlimited for now", pro: "Unlimited for now" },
  { feature: "Tailored CV & cover letter", free: "Unlimited for now", pro: "Unlimited for now" },
  { feature: "Interview Coach practice", free: "Unlimited for now", pro: "Unlimited for now" },
  { feature: "Salary insights by country", free: "Basic", pro: "Full", preview: true },
  { feature: "Ads", free: "On free pages", pro: "None" },
];

export default async function PricingPage() {
  const supabase = await createClient();
  const [{ data: planRows }, { data: userData }] = await Promise.all([
    supabase
      .from("plans")
      .select("id, name, price_cents, billing_cycle, tagline, feature_points, stripe_price_id")
      .order("price_cents", { ascending: true }),
    supabase.auth.getUser(),
  ]);
  const plans: PricingPlan[] = (planRows ?? []).map((p) => ({
    id: p.id,
    name: p.name,
    priceCents: p.price_cents,
    billingCycle: p.billing_cycle,
    tagline: p.tagline,
    featurePoints: Array.isArray(p.feature_points) ? (p.feature_points as string[]) : [],
    hasStripePrice: !!p.stripe_price_id,
  }));
  const anyPlanLive = plans.some((p) => p.priceCents > 0 && p.hasStripePrice);
  const stripeMode = getStripeMode();

  return (
    <div>
      <div className="border-b border-black/[0.06] bg-white px-4 py-10 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <nav className="mb-4 flex items-center gap-1.5 text-xs text-foreground/50">
            <Link href="/" className="hover:text-accent">
              Home
            </Link>
            <span>›</span>
            <span className="text-foreground/70">Pricing</span>
          </nav>
          <span
            className={`inline-block rounded-full px-3 py-1 text-xs font-bold uppercase ${
              anyPlanLive && stripeMode === "live"
                ? "bg-success-bg text-success-foreground"
                : "bg-accent-soft text-accent"
            }`}
          >
            {!anyPlanLive
              ? "Preview — not live yet"
              : stripeMode === "live"
                ? "Live"
                : stripeMode === "test"
                  ? "Checkout test mode"
                  : "Checkout not configured"}
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight">Simple pricing for job seekers</h1>
          <p className="mt-2 max-w-xl text-sm text-foreground/60">
            {!anyPlanLive
              ? "There's only one real plan today: every feature below (except rows marked (preview), which aren't built yet) is free and unlimited on every account. The prices shown are what we're planning to charge for later — nothing here can actually be purchased yet."
              : stripeMode === "live"
                ? "Subscribing below charges a real card through Stripe. The feature comparison underneath still reflects what's actually enforced today, not every limit shown as sold."
                : stripeMode === "test"
                  ? "Subscribing below runs the real Stripe Checkout flow, but billing is still in Stripe's test mode — no real card is charged yet. The feature comparison underneath still reflects what's actually enforced today, not every limit shown as sold."
                  : "Checkout isn't wired up on this deploy yet (no Stripe key configured), so Subscribe will show an error rather than charge anything."}
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <DynamicPricingCards plans={plans} isLoggedIn={!!userData?.user} />

        <div className="mt-10 overflow-hidden rounded-2xl border border-black/[0.06] bg-white shadow-sm">
          <h2 className="px-6 pt-6 font-semibold text-foreground">Compare plans</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-black/[0.06] text-xs font-semibold tracking-wide text-foreground/40 uppercase">
                  <th className="px-6 py-2 font-medium">Feature</th>
                  <th className="px-6 py-2 font-medium">Free</th>
                  <th className="px-6 py-2 font-medium">Pro</th>
                </tr>
              </thead>
              <tbody>
                {COMPARE_ROWS.map((row) => (
                  <tr key={row.feature} className="border-b border-black/[0.04] last:border-0">
                    <td className="px-6 py-3 text-foreground/80">
                      {row.feature}
                      {row.preview && <span className="ml-1.5 text-xs text-foreground/30">(preview)</span>}
                    </td>
                    <td className="px-6 py-3 text-foreground/70">{row.free}</td>
                    <td className="px-6 py-3 font-medium text-accent">{row.pro}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-6 rounded-2xl border border-black/[0.06] bg-white p-6 shadow-sm">
          <h2 className="font-semibold text-foreground">Good to know</h2>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-foreground/70">
            {anyPlanLive ? (
              <>
                <li>
                  Paid plans renew automatically every month at the price shown, until you cancel.{" "}
                  {stripeMode === "unconfigured"
                    ? "Checkout isn't wired up on this deploy yet, so subscribing isn't possible right now."
                    : (
                      <>
                        Manage or cancel any time from{" "}
                        <Link href="/dashboard/settings" className="text-accent underline underline-offset-2 hover:no-underline">
                          Settings
                        </Link>{" "}
                        — it opens Stripe&apos;s billing page, where you can also update your card and see invoices.
                      </>
                    )}
                </li>
                <li>Prices shown don&apos;t include any VAT or sales tax your country charges — you&apos;ll see the exact total on Stripe&apos;s checkout page before you pay.</li>
                <li>EU and UK customers can cancel within 14 days of subscribing for a full refund — email us to request one.</li>
              </>
            ) : (
              <>
                <li>Once billing exists, Pro would renew automatically at the price shown until you cancel.</li>
                <li>Prices would exclude VAT or sales tax where it applies — you&apos;d see the total before paying.</li>
                <li>EU and UK customers would be able to cancel within 14 days for a full refund.</li>
              </>
            )}
            <li>
              Employers never charge you to apply, on any plan.{" "}
              <a
                href="mailto:info@remotejobfeed.com?subject=Someone%20asked%20me%20to%20pay%20to%20apply"
                className="text-accent underline underline-offset-2 hover:no-underline"
              >
                Report anyone who asks
              </a>
              .
            </li>
          </ul>
        </div>

        <p className="mt-4 text-sm text-foreground/50">
          Hiring?{" "}
          <Link href="/signup" className="text-accent hover:underline">
            Post a job free
          </Link>
          .
        </p>

        <div className="mt-10">
          <JobAlertsBanner />
        </div>
      </div>
    </div>
  );
}
