"use client";

import { useEffect, useState } from "react";
import { readConsent, writeConsent, hasGPC } from "@/lib/consent";

export default function DoNotSellPanel() {
  const [optedOut, setOptedOut] = useState(false);
  const [gpcDetected, setGpcDetected] = useState(false);
  const [saved, setSaved] = useState(false);
  const [email, setEmail] = useState("");
  const [state, setState] = useState("");
  const [isAgent, setIsAgent] = useState(false);

  useEffect(() => {
    const existing = readConsent();
    if (existing) {
      setOptedOut(!existing.advertising);
    } else if (hasGPC()) {
      setOptedOut(true);
      setGpcDetected(true);
    }
  }, []);

  function save(value: boolean) {
    writeConsent(!value);
    setOptedOut(value);
    setSaved(true);
    setTimeout(() => window.location.reload(), 600);
  }

  const mailBody = encodeURIComponent(
    `Please opt me out of the sale/sharing of my personal information and targeted advertising.\n\nEmail on my account: ${email}\nState I live in: ${state}${isAgent ? "\nI'm an authorised agent submitting this on someone else's behalf." : ""}`,
  );
  const mailtoHref = `mailto:help@remotelyjobs.example?subject=${encodeURIComponent("Do not sell or share my personal information")}&body=${mailBody}`;

  return (
    <div>
      {gpcDetected && (
        <div className="mb-4 flex items-start gap-3 rounded-lg bg-success-bg px-4 py-3 text-sm text-success-foreground">
          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-success-foreground/15">
            ✓
          </span>
          <div>
            <p className="font-semibold">Global Privacy Control detected</p>
            <p className="mt-0.5">
              Your browser is sending an opt-out signal, so we already treat this browser as
              opted out. No form needed.
            </p>
          </div>
        </div>
      )}

      <h2 className="text-lg font-bold tracking-tight">Your choice</h2>
      <p className="mt-1 text-sm text-foreground/60">
        We don&apos;t sell CVs or profiles for money. But some US state laws count sharing data
        with ad partners for personalised ads as &quot;selling&quot; or &quot;sharing&quot;. Turn
        it off here.
      </p>

      <div className="mt-4 flex flex-col gap-3">
        <div className="flex items-start justify-between gap-4 rounded-xl border border-black/[0.06] p-4">
          <div>
            <p className="font-semibold">Opt out of sale, sharing and targeted ads</p>
            <p className="mt-0.5 text-sm text-foreground/60">
              Ads will still appear on free pages, but they won&apos;t use your activity.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={optedOut}
            onClick={() => save(!optedOut)}
            className={`relative mt-1 h-6 w-11 shrink-0 rounded-full transition-colors ${optedOut ? "bg-accent" : "bg-black/15"}`}
          >
            <span
              className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${optedOut ? "translate-x-5" : "translate-x-0.5"}`}
            />
          </button>
        </div>

        <div className="flex items-start justify-between gap-4 rounded-xl border border-black/[0.06] p-4">
          <div>
            <p className="font-semibold">Limit use of sensitive personal information</p>
            <p className="mt-0.5 text-sm text-foreground/60">
              We don&apos;t collect sensitive information such as race, health, or precise
              location, so there&apos;s nothing to limit.
            </p>
          </div>
          <span className="relative mt-1 h-6 w-11 shrink-0 rounded-full bg-black/10 opacity-60">
            <span className="absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow-sm" />
          </span>
        </div>
      </div>
      {saved && <p className="mt-2 text-xs text-success-foreground">Saved ✓ — reloading…</p>}

      <h2 className="mt-8 text-lg font-bold tracking-tight">Apply it to your account too</h2>
      <p className="mt-1 text-sm text-foreground/60">
        The switch above covers this browser. To cover every device you use, signed in or not,
        send this request — it opens an email to us with your details filled in; nothing is sent
        automatically.
      </p>
      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-foreground/50">Email on your account</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm focus:border-accent focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-foreground/50">State you live in</label>
          <input
            type="text"
            value={state}
            onChange={(e) => setState(e.target.value)}
            placeholder="California"
            className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm focus:border-accent focus:outline-none"
          />
        </div>
      </div>
      <label className="mt-3 flex items-center gap-2 text-sm text-foreground/70">
        <input
          type="checkbox"
          checked={isAgent}
          onChange={(e) => setIsAgent(e.target.checked)}
          className="h-4 w-4 rounded border-black/20 accent-accent"
        />
        I&apos;m an authorised agent sending this for someone else (we&apos;ll ask for proof)
      </label>
      <a
        href={mailtoHref}
        className="mt-3 inline-block rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground transition-colors hover:bg-accent-hover"
      >
        Send opt-out request
      </a>
    </div>
  );
}
