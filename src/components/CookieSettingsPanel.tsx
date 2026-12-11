"use client";

import { useEffect, useState } from "react";
import { readConsent, writeConsent, hasGPC } from "@/lib/consent";

export default function CookieSettingsPanel() {
  const [advertising, setAdvertising] = useState(false);
  const [gpcDetected, setGpcDetected] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const existing = readConsent();
    if (existing) {
      setAdvertising(existing.advertising);
    } else if (hasGPC()) {
      setAdvertising(false);
      setGpcDetected(true);
    }
  }, []);

  function save(value: boolean) {
    writeConsent(value);
    setAdvertising(value);
    setSaved(true);
    setTimeout(() => window.location.reload(), 600);
  }

  return (
    <div>
      {gpcDetected && (
        <div className="mb-4 rounded-lg bg-success-bg px-4 py-3 text-sm text-success-foreground">
          Your browser sends Global Privacy Control. We&apos;ve switched advertising cookies off for
          you.
        </div>
      )}

      <h2 className="text-lg font-bold tracking-tight">Your cookie choices</h2>
      <p className="mt-1 text-sm text-foreground/60">
        Choose which cookies we can use. You can change this any time from &quot;Cookie
        settings&quot; in the footer. Turning advertising off doesn&apos;t remove ads on free
        pages; it means the ads you see aren&apos;t based on your activity.
      </p>

      <div className="mt-4 flex flex-col gap-3">
        <div className="flex items-start justify-between gap-4 rounded-xl border border-black/[0.06] p-4">
          <div>
            <p className="font-semibold">Strictly necessary</p>
            <p className="mt-0.5 text-sm text-foreground/60">
              Keep you signed in, remember your cookie choice, and protect forms from abuse. Always
              on.
            </p>
            <p className="mt-1 text-xs text-foreground/40">Used by: Remotely Jobs, Supabase (sign-in)</p>
          </div>
          <span className="relative mt-1 h-6 w-11 shrink-0 rounded-full bg-accent opacity-60">
            <span className="absolute top-0.5 right-0.5 h-5 w-5 rounded-full bg-white shadow-sm" />
          </span>
        </div>

        <div className="flex items-start justify-between gap-4 rounded-xl border border-black/[0.06] p-4">
          <div>
            <p className="font-semibold">Advertising</p>
            <p className="mt-0.5 text-sm text-foreground/60">
              Show more relevant ads on free pages and measure our own ads on Google, Facebook and
              Instagram.
            </p>
            <p className="mt-1 text-xs text-foreground/40">Used by: Google AdSense, Meta Pixel (where configured)</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={advertising}
            onClick={() => setAdvertising((v) => !v)}
            className={`relative mt-1 h-6 w-11 shrink-0 rounded-full transition-colors ${advertising ? "bg-accent" : "bg-black/15"}`}
          >
            <span
              className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${advertising ? "translate-x-5" : "translate-x-0.5"}`}
            />
          </button>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => save(false)}
          className="rounded-full border border-black/10 px-4 py-2 text-sm font-medium transition-colors hover:bg-black/[0.03]"
        >
          Reject all
        </button>
        <button
          type="button"
          onClick={() => {
            setAdvertising(true);
            save(true);
          }}
          className="rounded-full border border-black/10 px-4 py-2 text-sm font-medium transition-colors hover:bg-black/[0.03]"
        >
          Accept all
        </button>
        <button
          type="button"
          onClick={() => save(advertising)}
          className="rounded-full bg-accent px-4 py-2 text-sm font-medium text-accent-foreground transition-colors hover:bg-accent-hover"
        >
          {saved ? "Saved ✓" : "Save my choices"}
        </button>
      </div>
    </div>
  );
}
