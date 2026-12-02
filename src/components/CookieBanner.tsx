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
    <div className="animate-slide-up fixed inset-x-4 bottom-4 z-50 rounded-xl border border-black/[0.06] bg-white p-4 text-sm shadow-lg sm:inset-x-auto sm:right-6 sm:bottom-6 sm:max-w-sm">
      <p className="text-foreground/70">
        We use cookies to run this site and, if you accept, to show
        personalized ads. See our{" "}
        <a href="/privacy" className="text-accent underline underline-offset-2">
          privacy policy
        </a>
        .
      </p>
      <div className="mt-3 flex justify-end gap-2">
        <button
          onClick={() => choose("declined")}
          className="rounded-md border border-black/10 px-3 py-1.5 text-sm transition-colors hover:bg-black/[0.03]"
        >
          Decline
        </button>
        <button
          onClick={() => choose("accepted")}
          className="rounded-md bg-accent px-3 py-1.5 text-sm font-medium text-accent-foreground transition-colors hover:bg-accent-hover"
        >
          Accept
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
