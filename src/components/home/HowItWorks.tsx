const STEPS = [
  {
    step: "1",
    title: "Search & filter",
    body: "Filter every listing by keyword, category, skill, work type, and how recently it was posted — all in one place.",
    icon: <path d="M11 11m-7 0a7 7 0 1 0 14 0a7 7 0 1 0-14 0M21 21l-4.3-4.3" />,
  },
  {
    step: "2",
    title: "Apply your way",
    body: "Some roles support one-click apply straight through Remote Job Feed. For the rest, apply on the company's site or by email, then mark it applied.",
    icon: <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />,
  },
  {
    step: "3",
    title: "Track everything",
    body: "Every application you make is logged to your dashboard, so you always know what you've sent and where it stands.",
    icon: <path d="M4 4h16v16H4zM4 9h16M9 9v11" />,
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
      <div className="relative mt-12 grid grid-cols-1 gap-8 sm:grid-cols-3 sm:gap-6">
        <div
          aria-hidden
          className="absolute top-7 right-0 left-0 hidden border-t-2 border-dashed border-accent-soft sm:block"
        />
        {STEPS.map((s) => (
          <div
            key={s.step}
            className="group animate-fade-in-up relative rounded-2xl border border-black/[0.06] bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg"
          >
            <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-accent text-white shadow-md shadow-accent/20 transition-transform group-hover:scale-105">
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {s.icon}
              </svg>
              <span className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-warning-bg text-xs font-bold text-warning-foreground ring-4 ring-white">
                {s.step}
              </span>
            </div>
            <h3 className="mt-5 font-semibold text-foreground">{s.title}</h3>
            <p className="mt-1.5 text-sm text-foreground/60">{s.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
