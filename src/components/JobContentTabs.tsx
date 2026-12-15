"use client";

import { useState, type ReactNode } from "react";

export default function JobContentTabs({ overview, company }: { overview: ReactNode; company: ReactNode }) {
  const [tab, setTab] = useState<"overview" | "company">("overview");

  return (
    <div>
      <div className="flex gap-6 border-b border-black/[0.06]">
        {(["overview", "company"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`-mb-px border-b-2 pb-3 text-sm font-semibold capitalize transition-colors ${
              tab === t ? "border-accent text-accent" : "border-transparent text-foreground/50 hover:text-foreground"
            }`}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="pt-5">{tab === "overview" ? overview : company}</div>
    </div>
  );
}
