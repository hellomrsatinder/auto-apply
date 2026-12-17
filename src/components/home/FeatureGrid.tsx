const ICONS: Record<string, React.ReactNode> = {
  shield: <path d="M12 3l7 3v5c0 4.5-3 8-7 9-4-1-7-4.5-7-9V6l7-3z" />,
  globe: (
    <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" />
  ),
  dollar: (
    <path d="M12 2v20M17 6c0-1.7-2.2-3-5-3s-5 1.3-5 3 2.2 3 5 3 5 1.3 5 3-2.2 3-5 3-5-1.3-5-3" />
  ),
};

const ICON_BG: Record<string, string> = {
  shield: "bg-success-bg text-success-foreground",
  globe: "bg-accent-soft text-accent",
  dollar: "bg-success-bg text-success-foreground",
};

const FEATURES: { icon: keyof typeof ICONS; title: string; body: string }[] = [
  {
    icon: "shield",
    title: "Really remote, or it's gone",
    body: "We read every job for office days, relocation and “hybrid” wording. If it isn't fully remote, we don't list it.",
  },
  {
    icon: "globe",
    title: "Open to your country",
    body: "Each job says which countries or time zones can apply, and we hide the ones you can't take.",
  },
  {
    icon: "dollar",
    title: "Pay shown up front",
    body: "When an employer gives us a salary range, we show it on the job — not held back until the final interview.",
  },
];

export default function FeatureGrid() {
  return (
    <section className="bg-background px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <div className="text-center">
          <p className="text-xs font-semibold tracking-wide text-accent uppercase">
            Why Remote Hire
          </p>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
            A job board built around one question: can I take this job?
          </h2>
        </div>
        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="animate-fade-in-up rounded-2xl border border-black/[0.06] bg-white p-6 shadow-sm"
            >
              <span className={`flex h-10 w-10 items-center justify-center rounded-full ${ICON_BG[f.icon]}`}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  {ICONS[f.icon]}
                </svg>
              </span>
              <h3 className="mt-4 font-semibold text-foreground">{f.title}</h3>
              <p className="mt-1.5 text-sm text-foreground/60">{f.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
