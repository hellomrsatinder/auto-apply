"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { runAllNow } from "@/app/admin/sources/actions";

export default function RunScrapeButton() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<string | null>(null);

  function handleClick() {
    setResult(null);
    startTransition(async () => {
      const summary = await runAllNow();
      const sourcesRun = Object.keys(summary).length;
      setResult(sourcesRun === 0 ? "Nothing due to run" : `Ran ${sourcesRun} source${sourcesRun === 1 ? "" : "s"}`);
      router.refresh();
    });
  }

  return (
    <span className="inline-flex items-center gap-2">
      <button
        onClick={handleClick}
        disabled={pending}
        className="shrink-0 rounded-md border border-black/10 bg-white px-4 py-2 text-sm font-medium transition-colors hover:bg-black/[0.03] disabled:opacity-50"
      >
        {pending ? "Scraping…" : "Run scrape now"}
      </button>
      {result && <span className="text-xs text-foreground/60">{result}</span>}
    </span>
  );
}
