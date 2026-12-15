export default function StatsBar({
  stats,
}: {
  stats: { value: string; label: string }[];
}) {
  return (
    <section className="bg-accent px-4 py-10 text-white sm:px-6">
      <div className="mx-auto grid max-w-5xl grid-cols-2 gap-6 text-center sm:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label}>
            <p className="text-3xl font-extrabold">{s.value}</p>
            <p className="mt-1 text-xs text-white/70">{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
