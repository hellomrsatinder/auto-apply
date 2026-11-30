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
      <div className="flex h-24 w-full items-center justify-center rounded-md border border-dashed border-black/15 text-xs text-foreground/50 dark:border-white/20">
        Ad slot ({slot}) - set NEXT_PUBLIC_ADSENSE_CLIENT_ID to enable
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
