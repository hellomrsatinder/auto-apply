"use client";

import { useState } from "react";

const PREFERENCES = [
  {
    key: "job_alerts",
    label: "Job alerts",
    description: "New jobs that match your saved searches.",
    defaultOn: true,
  },
  {
    key: "weekly_digest",
    label: "Weekly digest",
    description: "Top-paying jobs and new companies, once a week.",
    defaultOn: true,
  },
  {
    key: "career_tips",
    label: "Career tips",
    description: "Guides and advice, about twice a month.",
    defaultOn: false,
  },
  {
    key: "product_news",
    label: "Product news",
    description: "New features, a few times a year.",
    defaultOn: false,
  },
  {
    key: "partner_offers",
    label: "Partner offers",
    description: "Courses and tools from partners. Off unless you turn it on.",
    defaultOn: false,
  },
];

export default function EmailPreferencesForm() {
  const [prefs, setPrefs] = useState(
    Object.fromEntries(PREFERENCES.map((p) => [p.key, p.defaultOn]))
  );
  const [savedNote, setSavedNote] = useState<string | null>(null);

  return (
    <div>
      <div className="flex flex-col gap-3">
        {PREFERENCES.map((p) => (
          <div
            key={p.key}
            className="flex items-center justify-between gap-4 rounded-xl border border-black/[0.06] bg-white p-4"
          >
            <div>
              <p className="text-sm font-semibold">{p.label}</p>
              <p className="mt-0.5 text-sm text-foreground/60">{p.description}</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={prefs[p.key]}
              onClick={() => setPrefs((prev) => ({ ...prev, [p.key]: !prev[p.key] }))}
              className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                prefs[p.key] ? "bg-accent" : "bg-black/15"
              }`}
            >
              <span
                className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                  prefs[p.key] ? "translate-x-5" : "translate-x-0.5"
                }`}
              />
            </button>
          </div>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setSavedNote("Preview only — we don't send any of these emails yet, so there's nothing to save.")}
          className="rounded-full bg-accent px-4 py-2 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover hover:shadow"
        >
          Save preferences
        </button>
        <button
          type="button"
          onClick={() => {
            setPrefs(Object.fromEntries(PREFERENCES.map((p) => [p.key, false])));
            setSavedNote("Preview only — we don't send any of these emails yet, so there's nothing to unsubscribe from.");
          }}
          className="rounded-full border border-black/10 px-4 py-2 text-sm font-medium text-foreground/70 transition-colors hover:bg-black/[0.03]"
        >
          Unsubscribe from all
        </button>
      </div>
      {savedNote && <p className="mt-3 text-xs text-foreground/50">{savedNote}</p>}
    </div>
  );
}
