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
    <div className="fixed inset-x-0 bottom-0 z-50 border-t border-black/10 bg-background p-4 text-sm shadow-lg dark:border-white/10 sm:flex sm:items-center sm:justify-between">
      <p className="max-w-2xl text-foreground/80">
        We use cookies to run this site and, if you accept, to show
        personalized ads. See our{" "}
        <a href="/privacy" className="underline">
          privacy policy
        </a>
        .
      </p>
      <div className="mt-3 flex gap-2 sm:mt-0 sm:ml-4 sm:shrink-0">
        <button
          onClick={() => choose("declined")}
          className="rounded-md border border-black/15 px-3 py-1.5 dark:border-white/20"
        >
          Decline
        </button>
        <button
          onClick={() => choose("accepted")}
          className="rounded-md bg-foreground px-3 py-1.5 text-background"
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
