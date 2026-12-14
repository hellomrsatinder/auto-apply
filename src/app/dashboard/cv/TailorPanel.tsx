"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { tailorForJob } from "./actions";

export default function TailorPanel({
  jobs,
  initialJobId,
}: {
  jobs: { id: string; title: string; company_name: string }[];
  initialJobId?: string;
}) {
  const [jobId, setJobId] = useState(initialJobId ?? jobs[0]?.id ?? "");
  const [draft, setDraft] = useState("");
  const [pending, startTransition] = useTransition();
  const [note, setNote] = useState<string | null>(null);

  function handleGenerate() {
    if (!jobId) return;
    setNote(null);
    setDraft("");
    startTransition(async () => {
      const result = await tailorForJob(jobId);
      if (result.draft) setDraft(result.draft);
      else setNote(result.note ?? "No AI provider key is configured yet - add one in admin settings to use this.");
    });
  }

  if (jobs.length === 0) {
    return <p className="text-sm text-foreground/60">Save a job from Job matches first, then come back to tailor for it.</p>;
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <select
          value={jobId}
          onChange={(e) => setJobId(e.target.value)}
          className="rounded-md border border-black/10 bg-white px-2 py-1.5 text-sm"
        >
          {jobs.map((j) => (
            <option key={j.id} value={j.id}>
              {j.title} - {j.company_name}
            </option>
          ))}
        </select>
        <button
          disabled={pending}
          onClick={handleGenerate}
          className="rounded-md bg-accent px-3 py-1.5 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover disabled:opacity-50"
        >
          {pending ? "Drafting…" : "Draft cover letter"}
        </button>
        {jobId && (
          <Link href={`/dashboard/cv/tailor/${jobId}`} className="text-sm font-medium text-accent hover:underline">
            Or generate a tailored CV →
          </Link>
        )}
      </div>
      {note && <p className="mt-2 text-xs text-foreground/50">{note}</p>}
      {draft && (
        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          rows={10}
          className="mt-3 w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm focus:border-accent focus:outline-none"
        />
      )}
    </div>
  );
}
