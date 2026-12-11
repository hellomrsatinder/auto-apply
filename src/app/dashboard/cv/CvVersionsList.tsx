"use client";

import { useTransition } from "react";
import { getResumeDownloadUrl } from "./actions";

export type CvVersion = { id: string; filename: string; storage_path: string; created_at: string };

export default function CvVersionsList({ versions }: { versions: CvVersion[] }) {
  const [pending, startTransition] = useTransition();

  function handleDownload(storagePath: string) {
    startTransition(async () => {
      const url = await getResumeDownloadUrl(storagePath);
      if (url) window.open(url, "_blank", "noopener,noreferrer");
    });
  }

  if (versions.length === 0) return <p className="text-sm text-foreground/60">No CV uploaded yet.</p>;

  return (
    <div className="divide-y divide-black/[0.04]">
      {versions.map((v) => (
        <button
          key={v.id}
          disabled={pending}
          onClick={() => handleDownload(v.storage_path)}
          className="flex w-full items-center justify-between gap-3 py-2 text-left text-sm transition-colors hover:text-accent disabled:opacity-50"
        >
          <span className="truncate">{v.filename}</span>
          <span className="shrink-0 text-xs text-foreground/50">{new Date(v.created_at).toLocaleDateString()}</span>
        </button>
      ))}
    </div>
  );
}
