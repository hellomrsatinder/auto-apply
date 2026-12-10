const TOOLS: { icon: React.ReactNode; title: string; body: string }[] = [
  {
    icon: <path d="M6 3h9l3 3v15H6zM15 3v3h3" />,
    title: "ATS CV checker",
    body: "See how hiring software reads your CV.",
  },
  {
    icon: <path d="M11 4a7 7 0 1 1 0 14a7 7 0 0 1 0-14zM21 21l-4.3-4.3" />,
    title: "Keyword scanner",
    body: "Compare your CV with any job description.",
  },
  {
    icon: <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM8 12h8" />,
    title: "Can I take this job?",
    body: "Paste a job link to check its region limits.",
  },
  {
    icon: <path d="M12 3l7 3v5c0 4.5-3 8-7 9-4-1-7-4.5-7-9V6l7-3z" />,
    title: "Scam job checker",
    body: "Paste a listing and see the warning signs.",
  },
  {
    icon: <path d="M12 2v20M17 6c0-1.7-2.2-3-5-3s-5 1.3-5 3 2.2 3 5 3 5 1.3 5 3-2.2 3-5 3-5-1.3-5-3" />,
    title: "Salary checker",
    body: "Remote pay ranges by role and region.",
  },
  {
    icon: <path d="M4 20l4-1 10-10-3-3L5 16l-1 4zM14 6l3 3" />,
    title: "Cover letter starter",
    body: "A first draft from your CV and the job.",
  },
];

export default function FreeToolsSection() {
  return (
    <section id="free-tools" className="scroll-mt-20 bg-sidebar px-4 py-16 text-white sm:px-6">
      <div className="mx-auto max-w-5xl">
        <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
          Free tools, no sign-up needed
        </h2>
        <p className="mt-2 text-sm text-sidebar-foreground">
          Coming soon — try them right here once they&apos;re live.
        </p>
        <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {TOOLS.map((t) => (
            <div
              key={t.title}
              className="animate-fade-in-up flex items-start gap-3 rounded-xl bg-white/[0.06] p-4"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent text-white">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  {t.icon}
                </svg>
              </span>
              <div>
                <p className="font-medium text-white">{t.title}</p>
                <p className="mt-0.5 text-xs text-sidebar-foreground">{t.body}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
