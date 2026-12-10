export type CvScoreCardProps = {
  score: number;
  pointsAvailable: number;
  improvements: { label: string; delta: number }[];
};

const RADIUS = 30;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function CvScoreCard({ score, pointsAvailable, improvements }: CvScoreCardProps) {
  const progress = Math.max(0, Math.min(100, score)) / 100;
  const label = score >= 85 ? "strong" : score >= 60 ? "strong start" : "early days";

  return (
    <div className="animate-fade-in-up flex items-start gap-4 rounded-2xl bg-white p-5 text-left shadow-xl">
      <div className="relative flex h-16 w-16 shrink-0 items-center justify-center">
        <svg width="64" height="64" viewBox="0 0 64 64" className="-rotate-90">
          <circle cx="32" cy="32" r={RADIUS} fill="none" stroke="var(--accent-soft)" strokeWidth="6" />
          <circle
            cx="32"
            cy="32"
            r={RADIUS}
            fill="none"
            stroke="var(--accent)"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={CIRCUMFERENCE * (1 - progress)}
          />
        </svg>
        <span className="absolute text-lg font-bold text-foreground">{score}</span>
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="font-semibold text-foreground">CV score · {label}</h3>
        <p className="text-sm text-foreground/50">+{pointsAvailable} points available</p>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {improvements.map((imp) => (
            <span
              key={imp.label}
              className="rounded-full bg-warning-bg px-2.5 py-1 text-xs font-medium text-warning-foreground"
            >
              {imp.label} +{imp.delta}
            </span>
          ))}
        </div>
        <button
          type="button"
          className="mt-3 rounded-full bg-accent px-3.5 py-1.5 text-xs font-semibold text-white"
        >
          Fix with AI
        </button>
      </div>
    </div>
  );
}
