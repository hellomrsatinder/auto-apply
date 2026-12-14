"use client";

import { useState, useTransition } from "react";
import { addSkill, removeSkill } from "./actions";

export default function SkillsEditor({
  mySkills,
  allSkills,
}: {
  mySkills: { id: string; name: string }[];
  allSkills: { id: string; name: string }[];
}) {
  const [pending, startTransition] = useTransition();
  const [selected, setSelected] = useState("");
  const [error, setError] = useState<string | null>(null);
  const mySkillIds = new Set(mySkills.map((s) => s.id));
  const available = allSkills.filter((s) => !mySkillIds.has(s.id));

  function run(action: () => Promise<void>) {
    setError(null);
    startTransition(async () => {
      try {
        await action();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Something went wrong.");
      }
    });
  }

  function handleAdd() {
    if (!selected) return;
    run(() => addSkill(selected));
    setSelected("");
  }

  return (
    <div>
      <div className="flex flex-wrap gap-1.5">
        {mySkills.map((s) => (
          <span key={s.id} className="flex items-center gap-1 rounded-full bg-background px-2.5 py-1 text-xs text-foreground/70">
            {s.name}
            <button
              disabled={pending}
              onClick={() => run(() => removeSkill(s.id))}
              className="text-foreground/40 hover:text-danger-foreground"
              aria-label={`Remove ${s.name}`}
            >
              ×
            </button>
          </span>
        ))}
        {mySkills.length === 0 && <span className="text-xs text-foreground/50">No skills added yet.</span>}
      </div>
      <div className="mt-2 flex items-center gap-2">
        <select value={selected} onChange={(e) => setSelected(e.target.value)} className="rounded-md border border-black/10 bg-white px-2 py-1 text-sm">
          <option value="">Add a skill…</option>
          {available.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
        <button
          disabled={pending || !selected}
          onClick={handleAdd}
          className="rounded-md border border-black/10 px-2 py-1 text-xs transition-colors hover:bg-black/[0.03] disabled:opacity-50"
        >
          Add
        </button>
      </div>
      {error && <p className="mt-1 text-xs text-danger-foreground">{error}</p>}
    </div>
  );
}
