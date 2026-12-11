"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { askEmployer } from "./actions";

export default function AskEmployerButton({ jobId }: { jobId: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleClick() {
    setError(null);
    startTransition(async () => {
      try {
        const { conversationId } = await askEmployer(jobId);
        router.push(`/dashboard/messages/${conversationId}`);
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
        className="rounded-md border border-black/10 px-4 py-2 text-sm font-medium transition-colors hover:bg-black/[0.03] disabled:opacity-50"
      >
        {pending ? "Opening…" : "Ask the employer"}
      </button>
      {error && <p className="mt-1 text-xs text-danger-foreground">{error}</p>}
    </div>
  );
}
