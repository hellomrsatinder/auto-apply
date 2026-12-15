"use client";

import { useEffect, useRef } from "react";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

// Real AdSense ad unit. Renders nothing until both NEXT_PUBLIC_ADSENSE_CLIENT_ID
// is set and `slot` is the real numeric ad-unit ID from the AdSense dashboard
// (not a descriptive label) - a malformed or placeholder slot would just be a
// broken ad request, which AdSense policy flags. The push({}) call is required
// per <ins> instance for Google's script to actually request and render an ad
// into it; without it the tag just sits empty forever. ConsentGatedAdScripts
// only loads adsbygoogle.js after cookie consent, but pushing to the queue
// array before that script has loaded is safe - Google's script drains any
// already-queued pushes once it runs.
export default function AdSlot({ slot }: { slot: string }) {
  const client = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;
  const insRef = useRef<HTMLModElement>(null);
  const pushed = useRef(false);
  const isRealSlotId = /^\d+$/.test(slot);

  useEffect(() => {
    if (!client || !isRealSlotId || pushed.current) return;
    pushed.current = true;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // adsbygoogle.js isn't loaded (no consent yet, blocked, or offline) -
      // nothing to recover from here, the queued push is simply dropped.
    }
  }, [client, isRealSlotId]);

  if (!client || !isRealSlotId) return null;

  return (
    <ins
      ref={insRef}
      className="adsbygoogle block"
      style={{ display: "block" }}
      data-ad-client={client}
      data-ad-slot={slot}
      data-ad-format="auto"
      data-full-width-responsive="true"
    />
  );
}
