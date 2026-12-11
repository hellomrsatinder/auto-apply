import Link from "next/link";
import type { JobCategory, Skill } from "@/lib/types";
import { COUNTRIES } from "@/lib/eligibility";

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

const MIN_SALARY_OPTIONS: { value: string; label: string }[] = [
  { value: "", label: "Any" },
  { value: "60000", label: "$60k+" },
  { value: "90000", label: "$90k+" },
  { value: "120000", label: "$120k+" },
];

const JOB_TYPE_OPTIONS = ["Full-time", "Part-time", "Contract", "Internship"];

export default function JobFilters({
  categories,
  skills,
  selected,
}: {
  categories: JobCategory[];
  skills: Skill[];
  selected: {
    q?: string;
    category?: string;
    skill?: string;
    type?: string;
    posted?: string;
    country?: string;
    hideRestricted?: string;
    minSalary?: string;
    sourceEmployer?: string;
    sourceFeed?: string;
  };
}) {
  return (
    <form method="get" className="flex flex-col gap-6 rounded-2xl border border-black/[0.06] bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">Filters</h2>
        <Link href="/jobs" className="text-xs font-medium text-accent hover:underline">
          Reset
        </Link>
      </div>

      <div className="rounded-xl bg-accent-soft p-3">
        <label className="mb-1.5 block text-xs font-medium tracking-wide text-accent uppercase">
          I live in
        </label>
        <select
          name="country"
          defaultValue={selected.country ?? ""}
          className="w-full rounded-full border border-black/10 bg-white px-4 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
        >
          <option value="">Not sure / prefer not to say</option>
          {COUNTRIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <p className="mt-1.5 text-xs text-foreground/50">
          We&apos;ll flag jobs that look region-limited for you.
        </p>
        <label className="mt-2 flex items-center gap-2 text-xs text-foreground/70">
          <input
            type="checkbox"
            name="hideRestricted"
            value="1"
            defaultChecked={selected.hideRestricted !== "0"}
            className="h-3.5 w-3.5 rounded border-black/20 accent-accent"
          />
          <input type="hidden" name="hideRestricted" value="0" />
          Hide jobs I can&apos;t take from my country
        </label>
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
          className="w-full rounded-full border border-black/10 bg-white px-4 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-foreground/40">
          Category
        </label>
        <select
          name="category"
          defaultValue={selected.category ?? ""}
          className="w-full rounded-full border border-black/10 bg-white px-4 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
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
          className="w-full rounded-full border border-black/10 bg-white px-4 py-2 text-sm transition-colors focus:border-accent focus:outline-none"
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
        <legend className="mb-2 block text-xs font-medium uppercase tracking-wide text-foreground/40">
          Minimum salary
        </legend>
        <div className="flex flex-wrap gap-2">
          {MIN_SALARY_OPTIONS.map((opt) => (
            <label
              key={opt.value}
              className="has-checked:bg-accent has-checked:text-accent-foreground cursor-pointer rounded-full bg-background px-3 py-1.5 text-sm text-foreground/70 transition-colors"
            >
              <input
                type="radio"
                name="minSalary"
                value={opt.value}
                defaultChecked={(selected.minSalary ?? "") === opt.value}
                className="sr-only"
              />
              {opt.label}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 block text-xs font-medium uppercase tracking-wide text-foreground/40">
          Employment type
        </legend>
        <div className="flex flex-wrap gap-2">
          {JOB_TYPE_OPTIONS.map((label) => (
            <label
              key={label}
              className="flex cursor-not-allowed items-center gap-1.5 rounded-full bg-background px-3 py-1.5 text-sm text-foreground/30"
            >
              <input type="checkbox" disabled className="h-3.5 w-3.5 rounded border-black/10" />
              {label}
            </label>
          ))}
        </div>
        <p className="mt-1.5 text-xs text-foreground/40">
          We don&apos;t track employment type yet — coming soon.
        </p>
      </fieldset>

      <fieldset>
        <legend className="mb-2 block text-xs font-medium uppercase tracking-wide text-foreground/40">
          Source
        </legend>
        <div className="flex flex-col gap-2">
          <label className="flex items-center gap-2 text-sm text-foreground/80">
            <input
              type="checkbox"
              name="sourceEmployer"
              value="1"
              defaultChecked={selected.sourceEmployer !== "0"}
              className="h-3.5 w-3.5 rounded border-black/20 accent-accent"
            />
            <input type="hidden" name="sourceEmployer" value="0" />
            Posted by employer
          </label>
          <label className="flex items-center gap-2 text-sm text-foreground/80">
            <input
              type="checkbox"
              name="sourceFeed"
              value="1"
              defaultChecked={selected.sourceFeed !== "0"}
              className="h-3.5 w-3.5 rounded border-black/20 accent-accent"
            />
            <input type="hidden" name="sourceFeed" value="0" />
            From partner job feeds
          </label>
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 block text-xs font-medium uppercase tracking-wide text-foreground/40">
          Work type
        </legend>
        <div className="flex flex-wrap gap-2">
          {LOCATION_TYPES.map((opt) => (
            <label
              key={opt.value}
              className="has-checked:bg-accent has-checked:text-accent-foreground cursor-pointer rounded-full bg-background px-3 py-1.5 text-sm text-foreground/70 transition-colors"
            >
              <input
                type="radio"
                name="type"
                value={opt.value}
                defaultChecked={(selected.type ?? "") === opt.value}
                className="sr-only"
              />
              {opt.label}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 block text-xs font-medium uppercase tracking-wide text-foreground/40">
          Posted
        </legend>
        <div className="flex flex-wrap gap-2">
          {POSTED_OPTIONS.map((opt) => (
            <label
              key={opt.value}
              className="has-checked:bg-accent has-checked:text-accent-foreground cursor-pointer rounded-full bg-background px-3 py-1.5 text-sm text-foreground/70 transition-colors"
            >
              <input
                type="radio"
                name="posted"
                value={opt.value}
                defaultChecked={(selected.posted ?? "") === opt.value}
                className="sr-only"
              />
              {opt.label}
            </label>
          ))}
        </div>
      </fieldset>

      <button
        type="submit"
        className="rounded-full bg-accent px-4 py-2.5 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover hover:shadow"
      >
        Apply filters
      </button>
    </form>
  );
}
