export default function StatsBar({
  stats,
}: {
  stats: { value: string; label: string }[];
}) {
  return (
    <section className="bg-sidebar px-4 py-10 text-white sm:px-6">
      <div className="mx-auto grid max-w-5xl grid-cols-2 gap-6 sm:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="border-l-2 border-accent pl-3">
            <p className="text-3xl font-extrabold">{s.value}</p>
            <p className="mt-1 text-xs text-sidebar-foreground">{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
