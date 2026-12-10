// Placeholder ad unit. Wire up a real AdSense ad slot once the site has
// been approved: set NEXT_PUBLIC_ADSENSE_CLIENT_ID and pass a real
// `slot` id (from the AdSense dashboard) as a prop. Until then this
// renders nothing in production and a neutral placeholder in dev, so the
// layout never ships a broken/empty ad unit that AdSense would flag.
export default function AdSlot({ slot }: { slot: string }) {
  const client = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;

  if (!client) {
    if (process.env.NODE_ENV === "production") return null;
    return (
      <div className="flex h-24 w-full flex-col items-center justify-center gap-0.5 rounded-xl border border-dashed border-black/10 bg-surface px-4 text-center text-xs text-foreground/40">
        <span className="font-semibold tracking-wide uppercase">Advertisement</span>
        <span>
          Ad unit ({slot}) · loads only after the visitor accepts cookies · set
          NEXT_PUBLIC_ADSENSE_CLIENT_ID to enable
        </span>
      </div>
    );
  }

  return (
    <ins
      className="adsbygoogle block"
      style={{ display: "block" }}
      data-ad-client={client}
      data-ad-slot={slot}
      data-ad-format="auto"
      data-full-width-responsive="true"
    />
  );
}
