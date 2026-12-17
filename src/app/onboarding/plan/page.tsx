import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import OnboardingShell from "@/components/OnboardingShell";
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
    <OnboardingShell step={7}>
      <div className="flex flex-col gap-2.5">
        <span className="text-[13px] font-semibold text-accent">Step 7 of 7</span>
        <h1 className="m-0 text-[32px] font-extrabold tracking-[-0.6px] text-foreground">Choose your plan</h1>
        <p className="m-0 max-w-[620px] text-base leading-relaxed text-muted">
          Start free, or pick a plan for more applications and built-in AI. You can change or cancel any time.
        </p>
      </div>

      {plans.length > 0 ? (
        <OnboardingPlanCards plans={plans} />
      ) : (
        <p className="text-sm text-muted">No plans are set up yet — continue for free.</p>
      )}

      <aside className="flex items-start gap-3 rounded-2xl bg-background p-[18px] text-sm leading-relaxed text-muted">
        <span aria-hidden="true" className="flex h-7 w-7 flex-none items-center justify-center rounded-lg bg-accent-soft text-xs font-bold text-accent">
          i
        </span>
        <span>
          <strong className="text-foreground">Applying is always free with employers.</strong> Your plan pays for our
          tools, not for jobs. Employers can never charge you to apply.
        </span>
      </aside>

      <div className="mt-1 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-[22px]">
        <Link
          href="/onboarding/alerts"
          className="rounded-xl border border-input-border bg-white px-[21px] py-3 text-[15px] font-semibold text-foreground no-underline"
        >
          Back
        </Link>
        <Link href="/onboarding/done" className="px-4 py-3 text-[15px] font-semibold text-muted no-underline">
          Skip for now
        </Link>
      </div>
    </OnboardingShell>
  );
}
