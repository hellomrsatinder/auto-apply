export type HiringCompany = {
  name: string;
  salaryLabel: string;
};

export default function VerifiedTeamsScroller({ companies }: { companies: HiringCompany[] }) {
  if (companies.length === 0) return null;

  const track = [...companies, ...companies];

  return (
    <section className="border-b border-border bg-surface py-9">
      <div className="mx-auto flex max-w-[1280px] flex-col items-center gap-5 px-4 sm:px-6">
        <span className="text-sm text-muted">Verified remote teams hiring this week</span>
        <div
          className="w-full overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]"
          role="list"
          aria-label="Companies hiring this week"
        >
          <div className="animate-marquee flex w-max items-center gap-14">
            {track.map((c, i) => (
              <span
                key={`${c.name}-${i}`}
                role="listitem"
                className="flex shrink-0 items-center gap-2.5 text-xl font-bold tracking-tight text-foreground/35"
              >
                {c.name}
                <span className="rounded-full bg-success-bg px-2 py-0.5 text-[11px] font-semibold text-success-foreground">
                  {c.salaryLabel}
                </span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
