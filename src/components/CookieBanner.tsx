"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "cookie-consent";

export default function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      // Client-only reveal based on localStorage; must run post-mount to
      // avoid a server/client hydration mismatch.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (!localStorage.getItem(STORAGE_KEY)) setVisible(true);
    } catch {
      // localStorage unavailable (private mode) - skip the banner silently.
    }
  }, []);

  function choose(value: "accepted" | "declined") {
    try {
      localStorage.setItem(STORAGE_KEY, value);
    } catch {
      // ignore
    }
    setVisible(false);
    window.location.reload();
  }

  if (!visible) return null;

  return (
    <div className="animate-slide-up fixed inset-x-4 bottom-4 z-50 rounded-2xl border border-black/[0.06] bg-white p-4 text-sm shadow-lg sm:inset-x-auto sm:right-6 sm:bottom-6 sm:max-w-sm">
      <p className="text-foreground/70">
        We use essential cookies to run this site. With your consent, we and
        our ad partners, including Google and Meta, use cookies to show and
        measure ads. See our{" "}
        <a href="/privacy#cookies" className="text-accent underline underline-offset-2">
          cookie policy
        </a>{" "}
        ·{" "}
        <a href="/privacy#cookies" className="text-accent underline underline-offset-2">
          our partners
        </a>
        .
      </p>
      <div className="mt-3 flex flex-wrap justify-end gap-2">
        <button
          onClick={() => choose("declined")}
          className="rounded-full border border-black/10 px-3 py-1.5 text-sm transition-colors hover:bg-black/[0.03]"
        >
          Reject all
        </button>
        <a
          href="/privacy#cookies"
          className="rounded-full border border-black/10 px-3 py-1.5 text-sm transition-colors hover:bg-black/[0.03]"
        >
          Manage options
        </a>
        <button
          onClick={() => choose("accepted")}
          className="rounded-full bg-accent px-3 py-1.5 text-sm font-medium text-accent-foreground transition-colors hover:bg-accent-hover"
        >
          Accept all
        </button>
      </div>
    </div>
  );
}

export function hasAdConsent() {
  try {
    return localStorage.getItem(STORAGE_KEY) === "accepted";
  } catch {
    return false;
  }
}
