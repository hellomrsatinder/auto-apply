const COLORS = ["var(--accent)", "#f59e0b", "#0ea5e9"];

export default function StackedBarChart({
  data,
  series,
  formatValue = (v) => String(v),
}: {
  data: { label: string; values: number[] }[];
  series: string[];
  formatValue?: (v: number) => string;
}) {
  const totals = data.map((d) => d.values.reduce((a, b) => a + b, 0));
  const max = Math.max(1, ...totals);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-4 text-xs text-foreground/60">
        {series.map((s, i) => (
          <span key={s} className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
            {s}
          </span>
        ))}
      </div>
      <div className="mt-5 flex h-48 items-end gap-3">
        {data.map((d, i) => (
          <div key={d.label} className="flex flex-1 flex-col items-center gap-2">
            <span className="text-xs font-medium text-foreground/70">{formatValue(totals[i])}</span>
            <div className="flex w-full flex-col-reverse overflow-hidden rounded-t-md" style={{ height: "120px" }}>
              {d.values.map((v, j) => (
                <div
                  key={j}
                  style={{
                    height: `${(v / max) * 120}px`,
                    background: COLORS[j % COLORS.length],
                  }}
                />
              ))}
            </div>
            <span className="text-xs text-foreground/40">{d.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
