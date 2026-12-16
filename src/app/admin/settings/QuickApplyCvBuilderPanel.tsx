"use client";

import { useTransition } from "react";
import type { QuickApplyCvBuilderSettings } from "@/lib/appSettings";
import { updateQuickApplyCvBuilderSettings } from "./appSettingsActions";

export default function QuickApplyCvBuilderPanel({ settings }: { settings: QuickApplyCvBuilderSettings }) {
  const [pending, startTransition] = useTransition();

  function handleSubmit(formData: FormData) {
    startTransition(() => updateQuickApplyCvBuilderSettings(formData));
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-semibold tracking-tight">Quick apply &amp; CV builder</h2>
        <p className="mt-1 text-sm text-foreground/60">
          Monthly caps on the AI-backed CV tools, shared across every seeker regardless of plan today - a
          per-plan override comes from Plans &amp; prices once a seeker is on a paid plan.
        </p>
      </div>

      <form action={handleSubmit} className="space-y-5">
        <div>
          <label className="mb-1 block text-sm font-medium text-foreground">CV tailoring, per month</label>
          <p className="mb-2 text-xs text-foreground/50">
            How many times <code>tailorCvForJob</code> will generate a tailored CV or cover letter for one
            seeker in a calendar month.
          </p>
          <input
            type="number"
            name="cvTailorMonthlyLimit"
            min={0}
            defaultValue={settings.cvTailorMonthlyLimit}
            className="w-32 rounded-md border border-black/10 bg-white px-3 py-2 text-sm focus:border-accent focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-foreground">CV auto-fill, per month</label>
          <p className="mb-2 text-xs text-foreground/50">
            How many times &quot;Auto-fill from my CV&quot; will extract Headline/Skills/Education/
            Experience/Projects from an uploaded resume in a calendar month.
          </p>
          <input
            type="number"
            name="cvAutoFillMonthlyLimit"
            min={0}
            defaultValue={settings.cvAutoFillMonthlyLimit}
            className="w-32 rounded-md border border-black/10 bg-white px-3 py-2 text-sm focus:border-accent focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover disabled:opacity-50"
        >
          {pending ? "Saving…" : "Save"}
        </button>
      </form>
    </div>
  );
}
