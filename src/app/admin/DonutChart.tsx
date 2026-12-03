const COLORS: Record<string, string> = {
  active: "#22c55e",
  pending_review: "#f59e0b",
  flagged: "#ef4444",
  duplicate: "#94a3b8",
  expired: "#cbd5e1",
};

export default function DonutChart({
  segments,
}: {
  segments: { key: string; label: string; count: number }[];
}) {
  const total = Math.max(
    1,
    segments.reduce((sum, s) => sum + s.count, 0),
  );
  const radius = 54;
  const circumference = 2 * Math.PI * radius;

  const arcs = segments
    .filter((s) => s.count > 0)
    .reduce<{ key: string; label: string; count: number; length: number; offset: number }[]>((acc, s) => {
      const length = (s.count / total) * circumference;
      const offset = acc.length > 0 ? acc[acc.length - 1].offset + acc[acc.length - 1].length : 0;
      acc.push({ ...s, length, offset });
      return acc;
    }, []);

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center">
      <div className="relative shrink-0">
        <svg viewBox="0 0 140 140" className="h-36 w-36 -rotate-90">
          <circle cx="70" cy="70" r={radius} fill="none" stroke="currentColor" className="text-black/[0.05]" strokeWidth="16" />
          {arcs.map((arc) => (
            <circle
              key={arc.key}
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke={COLORS[arc.key] ?? "#94a3b8"}
              strokeWidth="16"
              strokeDasharray={`${arc.length} ${circumference - arc.length}`}
              strokeDashoffset={-arc.offset}
              strokeLinecap="butt"
            />
          ))}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-semibold tracking-tight">{total === 1 && segments.every((s) => s.count === 0) ? 0 : total}</span>
          <span className="text-xs text-foreground/50">total jobs</span>
        </div>
      </div>
      <div className="grid flex-1 grid-cols-1 gap-2 sm:grid-cols-2">
        {segments.map((s) => (
          <div key={s.key} className="flex items-center gap-2 text-sm">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: COLORS[s.key] ?? "#94a3b8" }}
            />
            <span className="text-foreground/60">{s.label}</span>
            <span className="ml-auto font-medium">{s.count}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
