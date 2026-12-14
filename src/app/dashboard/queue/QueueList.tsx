"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { removeFromQueue, sendApplications } from "./actions";

export type QueueJob = { id: string; title: string; company_name: string; salary_range: string | null; location_type: string };

export default function QueueList({ jobs }: { jobs: QueueJob[] }) {
  const router = useRouter();
  const [checked, setChecked] = useState<Set<string>>(new Set(jobs.map((j) => j.id)));
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function toggle(id: string) {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function handleSend() {
    const ids = [...checked];
    setError(null);
    startTransition(async () => {
      try {
        const { sent } = await sendApplications(ids);
        setResult(`Sent ${sent} application${sent === 1 ? "" : "s"}.`);
        router.refresh();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Something went wrong.");
      }
    });
  }

  function handleRemove(id: string) {
    setError(null);
    startTransition(async () => {
      try {
        await removeFromQueue(id);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Something went wrong.");
      }
    });
  }

  if (jobs.length === 0) {
    return <p className="text-sm text-foreground/60">Your queue is empty - add jobs from Job matches.</p>;
  }

  return (
    <div>
      <div className="divide-y divide-black/[0.04] rounded-xl border border-black/[0.06] bg-white shadow-sm">
        {jobs.map((j) => (
          <div key={j.id} className="flex items-center gap-3 p-4">
            <input
              type="checkbox"
              checked={checked.has(j.id)}
              onChange={() => toggle(j.id)}
              className="h-4 w-4 shrink-0"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{j.title}</p>
              <p className="text-sm text-foreground/60">
                {j.company_name} · {j.location_type}
                {j.salary_range ? ` · ${j.salary_range}` : ""}
              </p>
            </div>
            <button
              disabled={pending}
              onClick={() => handleRemove(j.id)}
              className="shrink-0 rounded-md border border-black/10 px-2 py-1 text-xs transition-colors hover:bg-black/[0.03] disabled:opacity-50"
            >
              Remove
            </button>
          </div>
        ))}
      </div>

      <div className="mt-4 flex items-center gap-3">
        <button
          disabled={pending || checked.size === 0}
          onClick={handleSend}
          className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover disabled:opacity-50"
        >
          {pending ? "Sending…" : `Send ${checked.size} approved`}
        </button>
        {result && <span className="text-sm text-foreground/60">{result}</span>}
      </div>
      {error && <p className="mt-1 text-xs text-danger-foreground">{error}</p>}
    </div>
  );
}
