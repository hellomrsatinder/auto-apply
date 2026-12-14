"use client";

import { useState, useTransition } from "react";
import { saveJob, unsaveJob } from "./actions";

export default function SaveToggleButton({ jobId, saved }: { jobId: string; saved: boolean }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleClick() {
    setError(null);
    startTransition(async () => {
      try {
        await (saved ? unsaveJob(jobId) : saveJob(jobId));
      } catch (e) {
        setError(e instanceof Error ? e.message : "Something went wrong.");
      }
    });
  }

  return (
    <div>
      <button
        disabled={pending}
        onClick={handleClick}
        className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover disabled:opacity-50"
      >
        {pending ? "Saving…" : saved ? "Remove from apply queue" : "Add to apply queue"}
      </button>
      {error && <p className="mt-1 text-xs text-danger-foreground">{error}</p>}
    </div>
  );
}
