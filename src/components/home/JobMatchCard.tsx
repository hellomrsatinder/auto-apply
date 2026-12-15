export type JobMatchCardProps = {
  initials: string;
  title: string;
  company: string;
  salary?: string;
  matchPercent: number;
  eligibilityLabel: string;
  featured?: boolean;
};

const RADIUS = 20;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function JobMatchCard({
  initials,
  title,
  company,
  salary,
  matchPercent,
  eligibilityLabel,
  featured = false,
}: JobMatchCardProps) {
  const progress = Math.max(0, Math.min(100, matchPercent)) / 100;

  return (
    <div
      className={`animate-fade-in-up rounded-2xl bg-white p-4 text-left shadow-sm ${
        featured ? "border-2 border-accent" : "border border-border"
      }`}
    >
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-semibold text-white">
          {initials}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-semibold text-foreground">{title}</h3>
          <p className="truncate text-sm text-muted">
            {company}
            {salary ? ` · ${salary}` : ""}
          </p>
          <span className="mt-1 inline-block rounded-full bg-success-bg px-2 py-0.5 text-xs font-medium text-success-foreground">
            {eligibilityLabel}
          </span>
        </div>
        <div className="relative flex h-11 w-11 shrink-0 items-center justify-center">
          <svg width="44" height="44" viewBox="0 0 44 44" className="-rotate-90">
            <circle cx="22" cy="22" r={RADIUS} fill="none" stroke="var(--border)" strokeWidth="4" />
            <circle
              cx="22"
              cy="22"
              r={RADIUS}
              fill="none"
              stroke="var(--accent)"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={CIRCUMFERENCE * (1 - progress)}
            />
          </svg>
          <span className="absolute text-xs font-bold text-foreground">{matchPercent}%</span>
        </div>
      </div>
    </div>
  );
}
