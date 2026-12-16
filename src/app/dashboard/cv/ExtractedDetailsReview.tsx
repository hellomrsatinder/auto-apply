"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  saveExtractedDetails,
  type ExtractedDetails,
  type ExtractedEducation,
  type ExtractedExperience,
  type ExtractedProject,
} from "./extractActions";

type CheckedItem<T> = T & { checked: boolean };

function omitChecked<T>(item: CheckedItem<T>): T {
  const rest: Record<string, unknown> = { ...item };
  delete rest.checked;
  return rest as T;
}

function Section<T>({
  title,
  items,
  setItems,
  renderFields,
  emptyLabel,
}: {
  title: string;
  items: CheckedItem<T>[];
  setItems: (items: CheckedItem<T>[]) => void;
  renderFields: (item: CheckedItem<T>, update: (patch: Partial<T>) => void) => React.ReactNode;
  emptyLabel: string;
}) {
  if (items.length === 0) {
    return (
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wide text-foreground/40">{title}</h3>
        <p className="mt-1 text-xs text-foreground/40">{emptyLabel}</p>
      </div>
    );
  }
  return (
    <div>
      <h3 className="text-xs font-semibold uppercase tracking-wide text-foreground/40">{title}</h3>
      <div className="mt-2 space-y-2">
        {items.map((item, i) => (
          <div key={i} className="flex items-start gap-2 rounded-md border border-black/[0.06] p-2">
            <input
              type="checkbox"
              checked={item.checked}
              onChange={(e) => {
                const next = [...items];
                next[i] = { ...item, checked: e.target.checked };
                setItems(next);
              }}
              className="mt-1"
            />
            <div className="flex-1 space-y-1">
              {renderFields(item, (patch) => {
                const next = [...items];
                next[i] = { ...item, ...patch };
                setItems(next);
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const fieldClass =
  "w-full rounded border border-black/10 bg-white px-2 py-1 text-xs focus:border-accent focus:outline-none";

export default function ExtractedDetailsReview({
  result,
  onClose,
}: {
  result: ExtractedDetails;
  onClose: () => void;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [headlineChecked, setHeadlineChecked] = useState(!!result.headline);
  const [headline, setHeadline] = useState(result.headline ?? "");

  const [skills, setSkills] = useState<CheckedItem<{ id: string; name: string }>[]>(
    result.matchedSkills.map((s) => ({ ...s, checked: true })),
  );
  const [education, setEducation] = useState<CheckedItem<ExtractedEducation>[]>(
    result.education.map((e) => ({ ...e, checked: true })),
  );
  const [experience, setExperience] = useState<CheckedItem<ExtractedExperience>[]>(
    result.experience.map((e) => ({ ...e, checked: true })),
  );
  const [projects, setProjects] = useState<CheckedItem<ExtractedProject>[]>(
    result.projects.map((p) => ({ ...p, checked: true })),
  );

  function handleSave() {
    setError(null);
    startTransition(async () => {
      const res = await saveExtractedDetails({
        headline: headlineChecked ? headline.trim() || null : null,
        skillIds: skills.filter((s) => s.checked).map((s) => s.id),
        education: education.filter((e) => e.checked).map(omitChecked),
        experience: experience.filter((e) => e.checked).map(omitChecked),
        projects: projects.filter((p) => p.checked).map(omitChecked),
      });
      if (res.error) setError(res.error);
      else {
        router.refresh();
        onClose();
      }
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-5 shadow-lg">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold">Review details from your CV</h2>
          <button onClick={onClose} className="text-xs text-foreground/50 hover:text-foreground">
            Close
          </button>
        </div>
        <p className="mt-1 text-xs text-foreground/50">
          Uncheck anything you don&apos;t want saved, or edit it first. Nothing is saved until you click Save.
        </p>

        <div className="mt-4 space-y-4">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-foreground/40">Headline</h3>
            {result.headline ? (
              <div className="mt-2 flex items-start gap-2 rounded-md border border-black/[0.06] p-2">
                <input
                  type="checkbox"
                  checked={headlineChecked}
                  onChange={(e) => setHeadlineChecked(e.target.checked)}
                  className="mt-1"
                />
                <input
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  className={`${fieldClass} flex-1`}
                />
              </div>
            ) : (
              <p className="mt-1 text-xs text-foreground/40">Nothing found.</p>
            )}
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-foreground/40">Skills</h3>
            {skills.length === 0 ? (
              <p className="mt-1 text-xs text-foreground/40">No matching catalog skills found.</p>
            ) : (
              <div className="mt-2 flex flex-wrap gap-2">
                {skills.map((s, i) => (
                  <label
                    key={s.id}
                    className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs ${
                      s.checked ? "border-accent/40 bg-accent-soft" : "border-black/10 text-foreground/50"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={s.checked}
                      onChange={(e) => {
                        const next = [...skills];
                        next[i] = { ...s, checked: e.target.checked };
                        setSkills(next);
                      }}
                    />
                    {s.name}
                  </label>
                ))}
              </div>
            )}
            {result.unmatchedSkillNames.length > 0 && (
              <p className="mt-2 text-xs text-foreground/40">
                Not in the skills list yet (not added): {result.unmatchedSkillNames.join(", ")}
              </p>
            )}
          </div>

          <Section
            title="Education"
            items={education}
            setItems={setEducation}
            emptyLabel="Nothing found."
            renderFields={(item, update) => (
              <>
                <input
                  value={item.school}
                  onChange={(e) => update({ school: e.target.value } as Partial<ExtractedEducation>)}
                  placeholder="School"
                  className={fieldClass}
                />
                <input
                  value={item.degree}
                  onChange={(e) => update({ degree: e.target.value } as Partial<ExtractedEducation>)}
                  placeholder="Degree"
                  className={fieldClass}
                />
                <input
                  value={item.period}
                  onChange={(e) => update({ period: e.target.value } as Partial<ExtractedEducation>)}
                  placeholder="Period"
                  className={fieldClass}
                />
              </>
            )}
          />

          <Section
            title="Experience"
            items={experience}
            setItems={setExperience}
            emptyLabel="Nothing found."
            renderFields={(item, update) => (
              <>
                <input
                  value={item.company}
                  onChange={(e) => update({ company: e.target.value } as Partial<ExtractedExperience>)}
                  placeholder="Company"
                  className={fieldClass}
                />
                <input
                  value={item.title}
                  onChange={(e) => update({ title: e.target.value } as Partial<ExtractedExperience>)}
                  placeholder="Title"
                  className={fieldClass}
                />
                <input
                  value={item.period}
                  onChange={(e) => update({ period: e.target.value } as Partial<ExtractedExperience>)}
                  placeholder="Period"
                  className={fieldClass}
                />
                <textarea
                  value={item.description}
                  onChange={(e) => update({ description: e.target.value } as Partial<ExtractedExperience>)}
                  placeholder="Description"
                  rows={2}
                  className={fieldClass}
                />
              </>
            )}
          />

          <Section
            title="Recent projects"
            items={projects}
            setItems={setProjects}
            emptyLabel="Nothing found."
            renderFields={(item, update) => (
              <>
                <input
                  value={item.name}
                  onChange={(e) => update({ name: e.target.value } as Partial<ExtractedProject>)}
                  placeholder="Project name"
                  className={fieldClass}
                />
                <input
                  value={item.period}
                  onChange={(e) => update({ period: e.target.value } as Partial<ExtractedProject>)}
                  placeholder="Period"
                  className={fieldClass}
                />
                <textarea
                  value={item.description}
                  onChange={(e) => update({ description: e.target.value } as Partial<ExtractedProject>)}
                  placeholder="Description"
                  rows={2}
                  className={fieldClass}
                />
              </>
            )}
          />
        </div>

        {error && <p className="mt-3 text-xs text-danger-foreground">{error}</p>}

        <div className="mt-5 flex justify-end gap-2">
          <button onClick={onClose} className="rounded-md border border-black/10 px-3 py-1.5 text-sm font-medium hover:bg-black/[0.03]">
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={pending}
            className="rounded-md bg-accent px-3 py-1.5 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover disabled:opacity-50"
          >
            {pending ? "Saving…" : "Save to profile"}
          </button>
        </div>
      </div>
    </div>
  );
}
