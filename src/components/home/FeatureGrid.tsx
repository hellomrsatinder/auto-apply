const ICONS: Record<string, React.ReactNode> = {
  shield: (
    <path d="M12 3l7 3v5c0 4.5-3 8-7 9-4-1-7-4.5-7-9V6l7-3z" />
  ),
  board: (
    <path d="M4 4h16v16H4zM4 9h16M9 9v11" />
  ),
  chart: (
    <path d="M4 20V10M10 20V4M16 20v-7" />
  ),
  chat: (
    <path d="M4 5h16v11H8l-4 3V5z" />
  ),
  dollar: (
    <path d="M12 2v20M17 6c0-1.7-2.2-3-5-3s-5 1.3-5 3 2.2 3 5 3 5 1.3 5 3-2.2 3-5 3-5-1.3-5-3" />
  ),
  bell: (
    <path d="M6 10a6 6 0 1 1 12 0c0 4 1.5 6 1.5 6h-15S6 14 6 10zM10 19a2 2 0 0 0 4 0" />
  ),
};

const ICON_BG: Record<string, string> = {
  shield: "bg-success-bg text-success-foreground",
  board: "bg-accent-soft text-accent",
  chart: "bg-info-bg text-info-foreground",
  chat: "bg-warning-bg text-warning-foreground",
  dollar: "bg-success-bg text-success-foreground",
  bell: "bg-accent-soft text-accent",
};

const FEATURES: { icon: keyof typeof ICONS; title: string; body: string; live: boolean }[] = [
  {
    icon: "shield",
    title: "Scam shield",
    body: "Spot something off? Report it and our moderation team reviews and removes it.",
    live: true,
  },
  {
    icon: "board",
    title: "Application tracker",
    body: "Every application tracked on your dashboard, from sent to shortlisted or not selected.",
    live: true,
  },
  {
    icon: "chart",
    title: "Search analytics",
    body: "See your reply rate by role, so you know what's working.",
    live: false,
  },
  {
    icon: "chat",
    title: "Message verified employers",
    body: "Ask questions or follow up with employers who post directly, in one inbox.",
    live: false,
  },
  {
    icon: "dollar",
    title: "Salary insights",
    body: "Every listing shows the pay range the employer published, right up front.",
    live: true,
  },
  {
    icon: "bell",
    title: "Smart job alerts",
    body: "Instant or daily alerts for jobs you match and can take. One email a day at most.",
    live: false,
  },
];

export default function FeatureGrid() {
  return (
    <section className="bg-background px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <div className="text-center">
          <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            And everything else you need
          </h2>
          <p className="mt-2 text-sm text-foreground/50">Built in, not bolted on.</p>
        </div>
        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="animate-fade-in-up rounded-2xl border border-black/[0.06] bg-white p-5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <span className={`flex h-9 w-9 items-center justify-center rounded-full ${ICON_BG[f.icon]}`}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    {ICONS[f.icon]}
                  </svg>
                </span>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                    f.live ? "bg-success-bg text-success-foreground" : "bg-black/5 text-foreground/40"
                  }`}
                >
                  {f.live ? "Live" : "Coming soon"}
                </span>
              </div>
              <h3 className="mt-3 font-semibold text-foreground">{f.title}</h3>
              <p className="mt-1 text-sm text-foreground/60">{f.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
