export type JobMatchCardProps = {
  initials: string;
  title: string;
  company: string;
  salary?: string;
  matchPercent: number;
  eligibilityLabel: string;
};

export default function JobMatchCard({
  initials,
  title,
  company,
  salary,
  matchPercent,
  eligibilityLabel,
}: JobMatchCardProps) {
  return (
    <div className="animate-fade-in-up rounded-2xl bg-white p-5 text-left shadow-xl">
      <div className="flex items-start justify-between gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-success-foreground text-sm font-semibold text-white">
          {initials}
        </span>
        <span className="text-lg font-bold text-success-foreground">{matchPercent}%</span>
      </div>
      <h3 className="mt-3 font-semibold text-foreground">{title}</h3>
      <p className="mt-0.5 text-sm text-foreground/50">
        {company}
        {salary ? ` · ${salary}` : ""}
      </p>
      <span className="mt-2.5 inline-block rounded-full bg-success-bg px-2.5 py-1 text-xs font-medium text-success-foreground">
        {eligibilityLabel}
      </span>
    </div>
  );
}
