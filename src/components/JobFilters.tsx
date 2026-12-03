import Link from "next/link";
import type { JobCategory, Skill } from "@/lib/types";

const LOCATION_TYPES: { value: string; label: string }[] = [
  { value: "", label: "Any work type" },
  { value: "remote", label: "Remote" },
  { value: "hybrid", label: "Hybrid" },
  { value: "onsite", label: "Onsite" },
];

const POSTED_OPTIONS: { value: string; label: string }[] = [
  { value: "", label: "Any time" },
  { value: "1", label: "Last 24 hours" },
  { value: "7", label: "Last 7 days" },
  { value: "30", label: "Last 30 days" },
];

export default function JobFilters({
  categories,
  skills,
  selected,
}: {
  categories: JobCategory[];
  skills: Skill[];
  selected: { q?: string; category?: string; skill?: string; type?: string; posted?: string };
}) {
  return (
    <form method="get" className="flex flex-col gap-6 rounded-xl border border-black/[0.06] bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">Filters</h2>
        <Link href="/jobs" className="text-xs font-medium text-accent hover:underline">
          Reset
        </Link>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-foreground/40">
          Keyword
        </label>
        <input
          type="text"
          name="q"
          defaultValue={selected.q}
          placeholder="e.g. React, Django, writer"
          className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-foreground/40">
          Category
        </label>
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
        <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-foreground/40">
          Skill
        </label>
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

      <fieldset>
        <legend className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-foreground/40">
          Work type
        </legend>
        <div className="flex flex-col gap-2">
          {LOCATION_TYPES.map((opt) => (
            <label key={opt.value} className="flex items-center gap-2 text-sm text-foreground/80">
              <input
                type="radio"
                name="type"
                value={opt.value}
                defaultChecked={(selected.type ?? "") === opt.value}
                className="accent-accent"
              />
              {opt.label}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-foreground/40">
          Posted
        </legend>
        <div className="flex flex-col gap-2">
          {POSTED_OPTIONS.map((opt) => (
            <label key={opt.value} className="flex items-center gap-2 text-sm text-foreground/80">
              <input
                type="radio"
                name="posted"
                value={opt.value}
                defaultChecked={(selected.posted ?? "") === opt.value}
                className="accent-accent"
              />
              {opt.label}
            </label>
          ))}
        </div>
      </fieldset>

      <button
        type="submit"
        className="rounded-md bg-accent px-4 py-2.5 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover hover:shadow"
      >
        Apply filters
      </button>
    </form>
  );
}
