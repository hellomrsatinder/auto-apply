import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import OnboardingProgress from "@/components/OnboardingProgress";
import OnboardingPlanCards, { type OnboardingPlan } from "./OnboardingPlanCards";

export const metadata = { title: "Choose your plan" };

export default async function OnboardingPlanPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: planRows } = await supabase
    .from("plans")
    .select("id, name, price_cents, billing_cycle, tagline, feature_points, stripe_price_id")
    .order("price_cents", { ascending: true });

  const plans: OnboardingPlan[] = (planRows ?? []).map((p) => ({
    id: p.id,
    name: p.name,
    priceCents: p.price_cents,
    billingCycle: p.billing_cycle,
    tagline: p.tagline,
    featurePoints: Array.isArray(p.feature_points) ? (p.feature_points as string[]) : [],
    hasStripePrice: !!p.stripe_price_id,
  }));

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-surface px-4 py-16">
      <div className="animate-fade-in-up w-full max-w-4xl rounded-2xl border border-black/[0.06] bg-white p-8 shadow-sm sm:p-10">
        <OnboardingProgress step={7} />
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-info-bg text-info-foreground">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2 14.5 8.5 21 9.3 16 13.8 17.5 20.5 12 17 6.5 20.5 8 13.8 3 9.3 9.5 8.5Z" />
          </svg>
        </div>
        <h1 className="mt-4 text-3xl font-bold tracking-tight">Choose your plan</h1>
        <p className="mt-2 text-sm text-foreground/60">
          Start free, or pick a plan for more applications and built-in AI.
        </p>
        <div className="mt-6">
          {plans.length > 0 ? (
            <OnboardingPlanCards plans={plans} />
          ) : (
            <p className="text-sm text-foreground/50">No plans are set up yet — continue for free.</p>
          )}
        </div>
        <Link
          href="/onboarding/done"
          className="mt-6 block text-center text-sm font-medium text-foreground/40 hover:text-foreground/60"
        >
          Skip this step
        </Link>
      </div>
    </div>
  );
}
