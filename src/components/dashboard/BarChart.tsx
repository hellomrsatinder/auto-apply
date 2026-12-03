export default function BarChart({
  data,
  formatValue = (v) => String(v),
}: {
  data: { label: string; value: number }[];
  formatValue?: (v: number) => string;
}) {
  const max = Math.max(1, ...data.map((d) => d.value));

  return (
    <div className="flex h-48 items-end gap-3">
      {data.map((d) => (
        <div key={d.label} className="flex flex-1 flex-col items-center gap-2">
          <span className="text-xs font-medium text-foreground/70">{formatValue(d.value)}</span>
          <div
            className="w-full rounded-t-md bg-accent transition-all"
            style={{ height: `${Math.max(4, (d.value / max) * 120)}px` }}
          />
          <span className="text-xs text-foreground/40">{d.label}</span>
        </div>
      ))}
    </div>
  );
}
