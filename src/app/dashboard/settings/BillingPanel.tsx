"use client";

import { useState, useTransition } from "react";
import { unstable_rethrow } from "next/navigation";
import { openBillingPortal } from "@/app/pricing/actions";

export type BillingStatus = {
  planName: string;
  priceCents: number;
  billingCycle: string;
  stripeMode: "live" | "test" | "unconfigured";
} | null;

export default function BillingPanel({ billing }: { billing: BillingStatus }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleManage() {
    setError(null);
    startTransition(async () => {
      try {
        await openBillingPortal();
      } catch (e) {
        unstable_rethrow(e);
        setError(e instanceof Error ? e.message : "Couldn't open billing.");
      }
    });
  }

  return (
    <div>
      <h2 className="font-semibold text-foreground">Plan &amp; billing</h2>
      {billing ? (
        <>
          <p className="mt-1 text-sm text-foreground/60">
            You&apos;re on <span className="font-medium text-foreground">{billing.planName}</span> — $
            {(billing.priceCents / 100).toFixed(2)} per {billing.billingCycle === "yearly" ? "year" : "month"},
            billed automatically until you cancel.
          </p>
          {billing.stripeMode === "test" && (
            <p className="mt-2 rounded-md border border-amber-600/20 bg-amber-50 px-3 py-2 text-xs text-amber-900">
              Billing is running in Stripe test mode right now, so this subscription isn&apos;t a real charge yet.
            </p>
          )}
          {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
          <button
            type="button"
            disabled={pending}
            onClick={handleManage}
            className="mt-3 rounded-full border border-black/10 px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-black/[0.03] disabled:opacity-50"
          >
            {pending ? "Opening billing…" : "Manage billing (change plan, update card, cancel)"}
          </button>
        </>
      ) : (
        <p className="mt-1 text-sm text-foreground/60">
          You&apos;re on the Free plan. See{" "}
          <a href="/pricing" className="text-accent hover:underline">
            pricing
          </a>{" "}
          to subscribe for more applications and built-in AI.
        </p>
      )}
    </div>
  );
}
