"use client";

import { useState } from "react";
import Link from "next/link";

const MONTHLY_PRICE = 8;
const YEARLY_MONTHLY_EQUIVALENT = 8; // $96/year ÷ 12, flat - see billedLabel below
const YEARLY_BILLED_TOTAL = 96;
const SAVE_PERCENT = 33;

export default function PricingCards() {
  const [yearly, setYearly] = useState(true);

  return (
    <div>
      <div className="inline-flex rounded-full bg-background p-1 text-sm">
        <button
          type="button"
          onClick={() => setYearly(false)}
          className={`rounded-full px-4 py-1.5 font-medium transition-colors ${!yearly ? "text-foreground/60" : "bg-accent text-white"}`}
        >
          Monthly
        </button>
        <button
          type="button"
          onClick={() => setYearly(true)}
          className={`rounded-full px-4 py-1.5 font-medium transition-colors ${yearly ? "bg-accent text-white" : "text-foreground/60"}`}
        >
          Yearly (save {SAVE_PERCENT}%)
        </button>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div className="rounded-2xl border border-black/[0.06] bg-white p-6 shadow-sm">
          <h2 className="font-semibold text-foreground">Free</h2>
          <p className="mt-4 text-4xl font-extrabold text-foreground">
            $0<span className="text-base font-normal text-foreground/40"> forever</span>
          </p>
          <p className="mt-2 text-sm text-foreground/60">Everything you need to search and apply.</p>
          <Link
            href="/signup"
            className="mt-6 block rounded-full border border-black/10 px-4 py-3 text-center text-sm font-semibold text-foreground transition-colors hover:bg-black/[0.03]"
          >
            Start free
          </Link>
        </div>

        <div className="relative rounded-2xl border-2 border-accent bg-white p-6 shadow-sm">
          <span className="absolute -top-3 right-6 rounded-full bg-accent px-2.5 py-1 text-xs font-bold text-white">
            Most popular
          </span>
          <h2 className="font-semibold text-foreground">Pro</h2>
          <p className="mt-4 text-4xl font-extrabold text-foreground">
            ${yearly ? YEARLY_MONTHLY_EQUIVALENT : MONTHLY_PRICE}
            <span className="text-base font-normal text-foreground/40"> per month</span>
          </p>
          <p className="mt-2 text-sm text-foreground/60">
            {yearly ? `Billed $${YEARLY_BILLED_TOTAL} once a year` : "Billed monthly"}
          </p>
          <button
            type="button"
            className="mt-6 w-full rounded-full bg-accent px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-accent-hover"
          >
            Try Pro free for 7 days
          </button>
          <p className="mt-2 text-xs text-foreground/40">
            Not live yet — no card will be charged. We&apos;d remind you before any trial ends.
          </p>
        </div>
      </div>
    </div>
  );
}
