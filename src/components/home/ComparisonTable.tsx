const ROWS: { label: string; without: string; with: string }[] = [
  {
    label: "Find",
    without: "Scroll through \"remote\" jobs that turn out to be hybrid or onsite",
    with: "Every listing is explicitly tagged remote, hybrid, or onsite",
  },
  {
    label: "Compare",
    without: "A dozen open tabs across different job boards",
    with: "Filter by keyword, category, skill, and work type in one place",
  },
  {
    label: "Apply",
    without: "Retype the same details on every company's site",
    with: "One-click apply where supported, tracked either way",
  },
  {
    label: "Track",
    without: "Lose track of what you've already applied to",
    with: "Every application logged on your dashboard",
  },
];

export default function ComparisonTable() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
      <h2 className="text-center text-2xl font-semibold tracking-tight sm:text-3xl">
        Job hunting, before and after
      </h2>
      <div className="mt-8 overflow-hidden rounded-2xl border border-black/[0.06] bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-black/[0.06] text-left text-xs font-semibold tracking-wide text-foreground/40 uppercase">
              <th className="px-4 py-3 sm:px-6">Step</th>
              <th className="px-4 py-3 sm:px-6">On your own</th>
              <th className="px-4 py-3 sm:px-6">With Remote Job Feed</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r) => (
              <tr key={r.label} className="border-b border-black/[0.06] last:border-0">
                <td className="px-4 py-4 font-medium text-foreground align-top sm:px-6">{r.label}</td>
                <td className="px-4 py-4 text-foreground/50 align-top sm:px-6">{r.without}</td>
                <td className="px-4 py-4 text-foreground align-top sm:px-6">{r.with}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
