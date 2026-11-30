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
      className="flex flex-col gap-3 rounded-lg border border-black/10 p-4 dark:border-white/10 sm:flex-row sm:items-end"
    >
      <div className="flex-1">
        <label className="mb-1 block text-xs text-foreground/60">Keyword</label>
        <input
          type="text"
          name="q"
          defaultValue={selected.q}
          placeholder="e.g. React, Django, writer"
          className="w-full rounded-md border border-black/15 bg-transparent px-3 py-2 text-sm dark:border-white/20"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs text-foreground/60">Category</label>
        <select
          name="category"
          defaultValue={selected.category ?? ""}
          className="w-full rounded-md border border-black/15 bg-transparent px-3 py-2 text-sm dark:border-white/20"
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
        <label className="mb-1 block text-xs text-foreground/60">Skill</label>
        <select
          name="skill"
          defaultValue={selected.skill ?? ""}
          className="w-full rounded-md border border-black/15 bg-transparent px-3 py-2 text-sm dark:border-white/20"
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
        className="rounded-md bg-foreground px-4 py-2 text-sm text-background"
      >
        Filter
      </button>
    </form>
  );
}
