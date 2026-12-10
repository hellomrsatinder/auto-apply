export default function TrustStrip() {
  return (
    <div className="border-y border-black/[0.06] bg-surface px-4 py-6">
      <p className="mx-auto max-w-5xl text-center text-xs text-foreground/50 sm:text-sm">
        Every listing is tagged remote, hybrid, or onsite automatically when it's imported — no
        guessing from the title. Currently sourced from{" "}
        <span className="font-medium text-foreground/70">We Work Remotely</span>, with more
        sources on the roadmap.
      </p>
    </div>
  );
}
