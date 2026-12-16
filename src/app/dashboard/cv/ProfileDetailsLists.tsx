"use client";

import { useTransition } from "react";
import { deleteEducation, deleteExperience, deleteProject } from "./extractActions";

export type Education = { id: string; school: string; degree: string | null; period: string | null };
export type Experience = {
  id: string;
  company: string;
  title: string | null;
  period: string | null;
  description: string | null;
};
export type Project = { id: string; name: string; description: string | null; period: string | null };

function DeleteButton({ onDelete }: { onDelete: () => Promise<void> }) {
  const [pending, startTransition] = useTransition();
  return (
    <button
      disabled={pending}
      onClick={() => startTransition(onDelete)}
      className="shrink-0 text-xs text-foreground/40 hover:text-danger-foreground disabled:opacity-50"
    >
      Remove
    </button>
  );
}

export function EducationList({ items }: { items: Education[] }) {
  if (items.length === 0) return <p className="text-sm text-foreground/60">No education added yet.</p>;
  return (
    <ul className="space-y-2">
      {items.map((e) => (
        <li key={e.id} className="flex items-start justify-between gap-2 text-sm">
          <div>
            <p className="font-medium">{e.school}</p>
            <p className="text-xs text-foreground/50">{[e.degree, e.period].filter(Boolean).join(" · ")}</p>
          </div>
          <DeleteButton onDelete={() => deleteEducation(e.id)} />
        </li>
      ))}
    </ul>
  );
}

export function ExperienceList({ items }: { items: Experience[] }) {
  if (items.length === 0) return <p className="text-sm text-foreground/60">No experience added yet.</p>;
  return (
    <ul className="space-y-3">
      {items.map((e) => (
        <li key={e.id} className="flex items-start justify-between gap-2 text-sm">
          <div>
            <p className="font-medium">
              {e.title ? `${e.title} · ` : ""}
              {e.company}
            </p>
            {e.period && <p className="text-xs text-foreground/50">{e.period}</p>}
            {e.description && <p className="mt-1 text-xs text-foreground/70">{e.description}</p>}
          </div>
          <DeleteButton onDelete={() => deleteExperience(e.id)} />
        </li>
      ))}
    </ul>
  );
}

export function ProjectsList({ items }: { items: Project[] }) {
  if (items.length === 0) return <p className="text-sm text-foreground/60">No projects added yet.</p>;
  return (
    <ul className="space-y-3">
      {items.map((p) => (
        <li key={p.id} className="flex items-start justify-between gap-2 text-sm">
          <div>
            <p className="font-medium">{p.name}</p>
            {p.period && <p className="text-xs text-foreground/50">{p.period}</p>}
            {p.description && <p className="mt-1 text-xs text-foreground/70">{p.description}</p>}
          </div>
          <DeleteButton onDelete={() => deleteProject(p.id)} />
        </li>
      ))}
    </ul>
  );
}
