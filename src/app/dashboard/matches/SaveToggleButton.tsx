"use client";

import { useTransition } from "react";
import { saveJob, unsaveJob } from "./actions";

export default function SaveToggleButton({ jobId, saved }: { jobId: string; saved: boolean }) {
  const [pending, startTransition] = useTransition();
  return (
    <button
      disabled={pending}
      onClick={() => startTransition(() => (saved ? unsaveJob(jobId) : saveJob(jobId)))}
      className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover disabled:opacity-50"
    >
      {pending ? "Saving…" : saved ? "Remove from apply queue" : "Add to apply queue"}
    </button>
  );
}
