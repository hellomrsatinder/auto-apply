"use client";

import { useState, useTransition } from "react";
import { unstable_rethrow } from "next/navigation";
import { startPlanCheckout } from "@/app/pricing/actions";

export type OnboardingPlan = {
  id: string;
  name: string;
  priceCents: number;
  billingCycle: string;
  tagline: string | null;
  featurePoints: string[];
  hasStripePrice: boolean;
};

function formatPrice(cents: number, cycle: string) {
  if (cents === 0) return { amount: "$0", suffix: "forever" };
  return { amount: `$${(cents / 100).toFixed(2)}`, suffix: `per ${cycle === "yearly" ? "year" : "month"}` };
}

export default function OnboardingPlanCards({ plans }: { plans: OnboardingPlan[] }) {
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  function handleSubscribe(planId: string) {
    setError(null);
    setPendingId(planId);
    startTransition(async () => {
      try {
        await startPlanCheckout(planId, "/onboarding/done");
      } catch (e) {
        unstable_rethrow(e);
        setError(e instanceof Error ? e.message : "Couldn't start checkout.");
        setPendingId(null);
      }
    });
  }

  return (
    <div>
      {error && (
        <p className="mb-4 rounded-lg border border-red-600/20 bg-red-600/5 px-4 py-2 text-sm text-red-600">{error}</p>
      )}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {plans.map((plan, i) => {
          const price = formatPrice(plan.priceCents, plan.billingCycle);
          const isFree = plan.priceCents === 0;
          const featured = !isFree && i === 1;
          return (
            <div
              key={plan.id}
              className={`relative flex flex-col rounded-2xl border bg-white p-5 shadow-sm ${
                featured ? "border-2 border-accent" : "border-black/[0.06]"
              }`}
            >
              {featured && (
                <span className="absolute -top-3 right-5 rounded-full bg-accent px-2.5 py-1 text-xs font-bold text-white">
                  Most popular
                </span>
              )}
              <h3 className="font-semibold text-foreground">{plan.name}</h3>
              <p className="mt-3 text-2xl font-extrabold text-foreground">
                {price.amount}
                <span className="text-sm font-normal text-foreground/40"> {price.suffix}</span>
              </p>
              {plan.tagline && <p className="mt-1.5 text-xs text-foreground/60">{plan.tagline}</p>}
              {plan.featurePoints.length > 0 && (
                <ul className="mt-3 flex-1 space-y-1 text-xs text-foreground/70">
                  {plan.featurePoints.map((point) => (
                    <li key={point} className="flex items-start gap-1.5">
                      <span className="mt-0.5 text-accent">✓</span>
                      {point}
                    </li>
                  ))}
                </ul>
              )}
              {isFree ? (
                <a
                  href="/onboarding/done"
                  className="mt-4 block rounded-full border border-black/10 px-4 py-2.5 text-center text-sm font-semibold text-foreground transition-colors hover:bg-black/[0.03]"
                >
                  Continue with Free
                </a>
              ) : plan.hasStripePrice ? (
                <button
                  type="button"
                  disabled={pendingId === plan.id}
                  onClick={() => handleSubscribe(plan.id)}
                  className="mt-4 w-full rounded-full bg-accent px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-hover disabled:opacity-50"
                >
                  {pendingId === plan.id ? "Redirecting to checkout…" : `Subscribe to ${plan.name}`}
                </button>
              ) : (
                <div>
                  <button type="button" disabled className="mt-4 w-full rounded-full bg-accent/50 px-4 py-2.5 text-sm font-semibold text-white">
                    Coming soon
                  </button>
                  <p className="mt-1.5 text-[11px] text-foreground/40">Not live yet — no card will be charged.</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
