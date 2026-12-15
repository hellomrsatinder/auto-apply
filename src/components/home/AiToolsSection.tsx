import Link from "next/link";

const TOOLS: { icon: React.ReactNode; title: string; body: string; href?: string; featured?: boolean }[] = [
  {
    icon: <path d="M9 12l2 2 4-4M12 3l8 4v5c0 4.5-3.5 8-8 9-4.5-1-8-4.5-8-9V7l8-4z" />,
    title: "Match score",
    body: "See how well you fit each job, and what's missing, before you apply.",
    featured: true,
  },
  {
    icon: <path d="M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5" />,
    title: "Tailored CV",
    body: "Rewrite your CV for one job in a click, using only your real experience.",
    href: "/dashboard/cv",
  },
  {
    icon: <path d="M4 5h16v12H4zM4 5l8 7 8-7" />,
    title: "Apply by email",
    body: "We prepare the email and attachments. You check it and press send.",
  },
  {
    icon: <path d="M12 2a4 4 0 0 1 4 4v3a4 4 0 0 1-8 0V6a4 4 0 0 1 4-4zM5 11a7 7 0 0 0 14 0M12 18v4" />,
    title: "Interview practice",
    body: "Answer real questions out loud and get feedback on clarity and pace.",
    href: "/dashboard/interview",
  },
];

const SKILL_BARS: { label: string; value: number }[] = [
  { label: "Skills", value: 94 },
  { label: "Experience", value: 90 },
  { label: "Job title", value: 88 },
];

export default function AiToolsSection() {
  return (
    <section className="bg-surface px-4 py-16 sm:px-6 sm:py-20">
      <div className="mx-auto grid max-w-[1280px] items-center gap-12 lg:grid-cols-2">
        <div>
          <span className="text-xs font-bold tracking-wide text-accent uppercase">AI job search tools</span>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            Apply faster, without sending the same CV everywhere
          </h2>
          <p className="mt-2 max-w-md text-sm text-muted">
            Free tools that help you choose the right jobs and send a stronger application. You
            review everything before it goes out.
          </p>

          <div className="mt-6 flex flex-col gap-3">
            {TOOLS.map((t) => {
              const row = (
                <div
                  className={`flex items-start gap-3 rounded-xl border p-4 ${
                    t.featured ? "border-accent/30 bg-accent-soft" : "border-border bg-background"
                  }`}
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      {t.icon}
                    </svg>
                  </span>
                  <div>
                    <p className="font-medium text-foreground">{t.title}</p>
                    <p className="mt-0.5 text-sm text-muted">{t.body}</p>
                  </div>
                </div>
              );
              return t.href ? (
                <Link key={t.title} href={t.href} className="transition-opacity hover:opacity-80">
                  {row}
                </Link>
              ) : (
                <div key={t.title}>{row}</div>
              );
            })}
          </div>

          <Link
            href="/signup"
            className="mt-6 inline-block rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-accent-hover"
          >
            Try the tools free
          </Link>
        </div>

        <div className="rounded-2xl bg-sidebar p-6 text-white">
          <p className="text-sm text-sidebar-foreground">Match score preview</p>
          <div className="mt-2 flex items-center justify-between">
            <p className="font-semibold text-white">Customer Support Lead · Brightpath</p>
            <span className="text-2xl font-extrabold text-accent-soft">92%</span>
          </div>
          <div className="mt-5 flex flex-col gap-4">
            {SKILL_BARS.map((bar) => (
              <div key={bar.label}>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-sidebar-foreground">{bar.label}</span>
                  <span className="text-white">{bar.value}%</span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full rounded-full bg-accent-soft" style={{ width: `${bar.value}%` }} />
                </div>
              </div>
            ))}
          </div>
          <p className="mt-5 rounded-lg bg-white/5 p-3 text-sm text-sidebar-foreground">
            Missing keyword: <span className="font-semibold text-white">Zendesk</span>. Add it if
            you&apos;ve used it.
          </p>
        </div>
      </div>
    </section>
  );
}
