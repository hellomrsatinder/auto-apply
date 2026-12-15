"use client";

import { useState } from "react";

const TIERS = [
  {
    name: "Starter",
    monthly: 0,
    yearly: 0,
    priceLabel: "1 active job",
    blurb: "Try us with one job.",
    features: ["1 job for 30 days", "Applicant inbox", "Screening questions", "Basic analytics"],
    cta: "Post for free",
    highlight: false,
  },
  {
    name: "Standard",
    monthly: 149,
    yearly: 119,
    priceLabel: "per month",
    blurb: "For teams hiring now and then.",
    features: ["3 active jobs", "Match scores on applicants", "Team access (3 seats)", "Email support"],
    cta: "Choose Standard",
    highlight: true,
    badge: "Most popular",
  },
  {
    name: "Growth",
    monthly: 399,
    yearly: 319,
    priceLabel: "per month",
    blurb: "For steady remote hiring.",
    features: ["10 active jobs", "2 sponsored boosts a month", "ATS integrations", "Priority support"],
    cta: "Choose Growth",
    highlight: false,
  },
  {
    name: "Enterprise",
    monthly: null,
    yearly: null,
    priceLabel: "Custom",
    blurb: "Unlimited jobs and API.",
    features: ["Unlimited jobs", "Feeds and API", "SSO and audit log", "Dedicated manager"],
    cta: "Talk to sales",
    highlight: false,
  },
];

export default function EmployerPricingCards() {
  const [yearly, setYearly] = useState(false);

  return (
    <div>
      <div className="inline-flex rounded-full bg-background p-1 text-sm">
        <button
          type="button"
          onClick={() => setYearly(false)}
          className={`rounded-full px-4 py-1.5 font-medium transition-colors ${!yearly ? "bg-accent text-white" : "text-foreground/60"}`}
        >
          Monthly
        </button>
        <button
          type="button"
          onClick={() => setYearly(true)}
          className={`rounded-full px-4 py-1.5 font-medium transition-colors ${yearly ? "bg-accent text-white" : "text-foreground/60"}`}
        >
          Yearly (save 20%)
        </button>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {TIERS.map((tier) => (
          <div
            key={tier.name}
            className={`relative rounded-2xl border bg-white p-5 shadow-sm ${tier.highlight ? "border-2 border-accent" : "border-black/[0.06]"}`}
          >
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-foreground">{tier.name}</h3>
              {tier.badge && (
                <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-bold text-white">{tier.badge}</span>
              )}
            </div>
            {tier.monthly === null ? (
              <p className="mt-3 text-3xl font-extrabold text-foreground">Custom</p>
            ) : (
              <p className="mt-3">
                <span className="text-3xl font-extrabold text-foreground">${yearly ? tier.yearly : tier.monthly}</span>
                {tier.monthly > 0 && <span className="text-sm font-normal text-foreground/40"> per month</span>}
              </p>
            )}
            {tier.monthly === 0 && <p className="text-xs text-foreground/40">{tier.priceLabel}</p>}
            <p className="mt-2 text-sm text-foreground/60">{tier.blurb}</p>
            <ul className="mt-3 flex flex-col gap-1.5 text-sm text-foreground/70">
              {tier.features.map((f) => (
                <li key={f}>• {f}</li>
              ))}
            </ul>
            <a
              href={`mailto:help@remotelyjobs.example?subject=${encodeURIComponent(`Interested in the ${tier.name} plan`)}`}
              className={`mt-4 block rounded-full px-4 py-2.5 text-center text-sm font-semibold transition-colors ${
                tier.highlight ? "bg-accent text-white hover:bg-accent-hover" : "bg-accent-soft text-accent hover:bg-accent-soft/70"
              }`}
            >
              {tier.cta}
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}
