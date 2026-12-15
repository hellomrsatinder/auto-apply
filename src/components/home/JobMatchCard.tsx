import { avatarColor } from "@/lib/avatar";

export type JobMatchCardProps = {
  initials: string;
  title: string;
  company: string;
  salary?: string;
  matchPercent: number;
  eligibilityLabel: string;
  featured?: boolean;
};

const RADIUS = 24;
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
      className={`animate-fade-in-up rounded-2xl bg-white p-5 text-left shadow-sm ${
        featured ? "border-2 border-accent" : "border border-border"
      }`}
    >
      <div className="flex items-center gap-4">
        <span
          className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-lg font-bold text-white ${avatarColor(company)}`}
        >
          {initials}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-xl font-extrabold text-foreground">{title}</h3>
          <p className="truncate text-base text-muted">
            {company}
            {salary ? ` · ${salary}` : ""}
          </p>
          <span className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-success-foreground">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 6L9 17l-5-5" />
            </svg>
            {eligibilityLabel}
          </span>
        </div>
        <div className="relative flex h-14 w-14 shrink-0 items-center justify-center">
          <svg width="56" height="56" viewBox="0 0 56 56" className="-rotate-90">
            <circle cx="28" cy="28" r={RADIUS} fill="none" stroke="var(--border)" strokeWidth="5" />
            <circle
              cx="28"
              cy="28"
              r={RADIUS}
              fill="none"
              stroke="var(--accent)"
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={CIRCUMFERENCE * (1 - progress)}
            />
          </svg>
          <span className="absolute text-base font-extrabold text-foreground">{matchPercent}%</span>
        </div>
      </div>
    </div>
  );
}
