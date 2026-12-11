"use client";

import { useState } from "react";

const PRESETS = [40_000, 60_000, 90_000, 120_000, 180_000];

function money(n: number) {
  return n.toLocaleString("en-US", { maximumFractionDigits: n < 1000 ? 2 : 0 });
}

export default function SalaryConverterTool() {
  const [yearly, setYearly] = useState(90_000);

  const monthly = yearly / 12;
  const weekly = yearly / 52;
  const hourly = yearly / (52 * 40);

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setYearly(p)}
            className={`rounded-md px-3.5 py-2 text-sm font-medium transition-colors ${
              yearly === p ? "bg-accent text-white" : "border border-black/10 text-foreground/70 hover:bg-black/[0.03]"
            }`}
          >
            ${money(p)}
          </button>
        ))}
      </div>
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-lg bg-background p-4">
          <p className="text-xs text-foreground/50">Monthly</p>
          <p className="mt-1 text-xl font-bold">${money(monthly)}</p>
        </div>
        <div className="rounded-lg bg-background p-4">
          <p className="text-xs text-foreground/50">Weekly</p>
          <p className="mt-1 text-xl font-bold">${money(weekly)}</p>
        </div>
        <div className="rounded-lg bg-background p-4">
          <p className="text-xs text-foreground/50">Hourly</p>
          <p className="mt-1 text-xl font-bold">${money(hourly)}</p>
        </div>
      </div>
      <p className="mt-3 text-xs text-foreground/40">
        Before tax. Hourly assumes 40 hours a week, 52 weeks a year.
      </p>
    </div>
  );
}
