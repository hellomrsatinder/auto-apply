"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { quickEditJob } from "./actions";

export type QuickEditJob = {
  id: string;
  title: string;
  companyId: string | null;
  contactId: string | null;
  hiringPersonName: string | null;
  hiringPersonEmail: string | null;
  skillIds: string[];
};

export default function QuickEditModal({
  job,
  allSkills,
  onClose,
}: {
  job: QuickEditJob;
  allSkills: { id: string; name: string }[];
  onClose: () => void;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function handleSubmit(formData: FormData) {
    startTransition(async () => {
      await quickEditJob(job.id, job.companyId, job.contactId, formData);
      router.refresh();
      onClose();
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="max-h-[85vh] w-full max-w-md overflow-y-auto rounded-xl bg-white p-6 shadow-lg">
        <h2 className="text-base font-semibold tracking-tight">Quick edit</h2>
        <p className="mt-1 text-sm text-foreground/60">{job.title}</p>

        <form action={handleSubmit} className="mt-4 flex flex-col gap-4">
          {job.companyId ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-foreground/50">Hiring person name</label>
                <input
                  type="text"
                  name="hiringPersonName"
                  defaultValue={job.hiringPersonName ?? ""}
                  className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm focus:border-accent focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-foreground/50">Hiring person email</label>
                <input
                  type="email"
                  name="hiringPersonEmail"
                  defaultValue={job.hiringPersonEmail ?? ""}
                  className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm focus:border-accent focus:outline-none"
                />
              </div>
              <p className="col-span-full text-[11px] text-foreground/40">Applies to every job from this company, not just this one.</p>
            </div>
          ) : (
            <p className="text-sm text-foreground/50">No company linked to this job yet, so a hiring contact can&apos;t be saved here.</p>
          )}

          <div>
            <label className="mb-1 block text-xs font-medium text-foreground/50">Skills</label>
            <div className="grid max-h-40 grid-cols-2 gap-1.5 overflow-y-auto rounded-md border border-black/10 p-2 sm:grid-cols-3">
              {allSkills.map((skill) => (
                <label key={skill.id} className="flex items-center gap-1.5 text-sm">
                  <input type="checkbox" name="skillIds" value={skill.id} defaultChecked={job.skillIds.includes(skill.id)} className="accent-accent" />
                  {skill.name}
                </label>
              ))}
              {allSkills.length === 0 && <p className="col-span-full text-sm text-foreground/50">No skills defined yet.</p>}
            </div>
          </div>

          <div className="mt-1 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={pending}
              className="rounded-md border border-black/10 px-4 py-2 text-sm font-medium transition-colors hover:bg-black/[0.03] disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={pending}
              className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover disabled:opacity-50"
            >
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
