"use client";

import { useState, useTransition } from "react";
import { extractResumeDetails, type ExtractedDetails } from "./extractActions";
import ExtractedDetailsReview from "./ExtractedDetailsReview";

export default function AutoFillFromCvButton({ storagePath }: { storagePath: string }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ExtractedDetails | null>(null);

  function handleClick() {
    setError(null);
    startTransition(async () => {
      const res = await extractResumeDetails(storagePath);
      if (res.ok) setResult(res.result);
      else setError(res.note);
    });
  }

  return (
    <div className="mt-2">
      <button
        type="button"
        onClick={handleClick}
        disabled={pending}
        className="rounded-md border border-black/10 px-3 py-1.5 text-xs font-medium transition-colors hover:bg-black/[0.03] disabled:opacity-50"
      >
        {pending ? "Reading your CV…" : "Auto-fill from my CV"}
      </button>
      {error && <p className="mt-1.5 text-xs text-danger-foreground">{error}</p>}
      {result && <ExtractedDetailsReview result={result} onClose={() => setResult(null)} />}
    </div>
  );
}
