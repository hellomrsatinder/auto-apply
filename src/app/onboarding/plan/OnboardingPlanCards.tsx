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
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        {plans.map((plan, i) => {
          const price = formatPrice(plan.priceCents, plan.billingCycle);
          const isFree = plan.priceCents === 0;
          const featured = !isFree && i === 1;
          return (
            <div
              key={plan.id}
              className={`flex flex-col gap-2.5 rounded-[20px] border p-[22px] text-muted ${
                featured ? "border-accent" : "border-border"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="flex items-center gap-2.5">
                  <span className="h-5 w-5 flex-none rounded-full border-2 border-input-border box-border" />
                  <span className="text-lg font-bold text-foreground">{plan.name}</span>
                </span>
                {featured && (
                  <span className="rounded-full bg-accent px-2.5 py-1 text-[11px] font-semibold text-accent-foreground">
                    Most popular
                  </span>
                )}
              </div>
              <div>
                <span className="text-[30px] font-extrabold text-foreground">{price.amount}</span>
                <span className="text-sm text-muted-2"> {price.suffix}</span>
              </div>
              {plan.tagline && <span className="text-[13px] text-muted">{plan.tagline}</span>}
              {plan.featurePoints.length > 0 && (
                <ul className="flex flex-col gap-1.5 text-sm">
                  {plan.featurePoints.map((point) => (
                    <li key={point} className="flex items-start gap-2">
                      <span className="mt-0.5 flex-none text-accent">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M5 12.5l4.5 4.5L19 7.5" />
                        </svg>
                      </span>
                      {point}
                    </li>
                  ))}
                </ul>
              )}
              {isFree ? (
                <a
                  href="/onboarding/done"
                  className="mt-2 rounded-xl border border-input-border bg-white px-4 py-3 text-center text-sm font-semibold text-foreground no-underline transition-colors hover:bg-background"
                >
                  Start free
                </a>
              ) : plan.hasStripePrice ? (
                <button
                  type="button"
                  disabled={pendingId === plan.id}
                  onClick={() => handleSubscribe(plan.id)}
                  className="mt-2 rounded-xl bg-accent px-4 py-3 text-sm font-semibold text-accent-foreground transition-colors hover:bg-accent-hover disabled:opacity-50"
                >
                  {pendingId === plan.id ? "Redirecting to checkout…" : `Subscribe to ${plan.name}`}
                </button>
              ) : (
                <div>
                  <button type="button" disabled className="mt-2 w-full rounded-xl bg-accent/50 px-4 py-3 text-sm font-semibold text-accent-foreground">
                    Coming soon
                  </button>
                  <p className="mt-1.5 text-[11px] text-muted-2">Not live yet — no card will be charged.</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
