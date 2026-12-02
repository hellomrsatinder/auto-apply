import type { JobCategory, Skill } from "@/lib/types";

export default function JobFilters({
  categories,
  skills,
  selected,
}: {
  categories: JobCategory[];
  skills: Skill[];
  selected: { q?: string; category?: string; skill?: string };
}) {
  return (
    <form
      method="get"
      className="flex flex-col gap-3 rounded-xl border border-black/[0.06] bg-white p-4 shadow-sm sm:flex-row sm:items-end"
    >
      <div className="flex-1">
        <label className="mb-1 block text-xs font-medium text-foreground/50">Keyword</label>
        <input
          type="text"
          name="q"
          defaultValue={selected.q}
          placeholder="e.g. React, Django, writer"
          className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-foreground/50">Category</label>
        <select
          name="category"
          defaultValue={selected.category ?? ""}
          className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-foreground/50">Skill</label>
        <select
          name="skill"
          defaultValue={selected.skill ?? ""}
          className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
        >
          <option value="">All skills</option>
          {skills.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>
      <button
        type="submit"
        className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover hover:shadow"
      >
        Filter
      </button>
    </form>
  );
}
