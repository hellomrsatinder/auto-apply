const STEPS = [
  {
    step: "1",
    title: "Search & filter",
    body: "Filter every listing by keyword, category, skill, work type, and how recently it was posted — all in one place.",
  },
  {
    step: "2",
    title: "Apply your way",
    body: "Some roles support one-click apply straight through Remotely Jobs. For the rest, apply on the company's site or by email, then mark it applied.",
  },
  {
    step: "3",
    title: "Track everything",
    body: "Every application you make is logged to your dashboard, so you always know what you've sent and where it stands.",
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="mx-auto max-w-5xl scroll-mt-20 px-4 py-16 sm:px-6">
      <div className="text-center">
        <p className="text-xs font-semibold tracking-wide text-accent uppercase">How it works</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
          From search to tracked application
        </h2>
      </div>
      <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-3">
        {STEPS.map((s) => (
          <div
            key={s.step}
            className="animate-fade-in-up rounded-2xl border border-black/[0.06] bg-white p-6 shadow-sm"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent-soft text-sm font-semibold text-accent">
              {s.step}
            </span>
            <h3 className="mt-4 font-medium text-foreground">{s.title}</h3>
            <p className="mt-1.5 text-sm text-foreground/60">{s.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
