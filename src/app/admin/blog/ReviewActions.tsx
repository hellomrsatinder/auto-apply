"use client";

import { useTransition } from "react";
import { approvePost, sendBackToDraft } from "./actions";

export default function ReviewActions({ postId }: { postId: string }) {
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex shrink-0 gap-2">
      <button
        disabled={pending}
        onClick={() => startTransition(() => sendBackToDraft(postId))}
        className="rounded-md border border-black/10 px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-black/[0.03]"
      >
        Ask for changes
      </button>
      <button
        disabled={pending}
        onClick={() => startTransition(() => approvePost(postId))}
        className="rounded-md bg-accent px-2.5 py-1.5 text-xs font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover"
      >
        Approve
      </button>
    </div>
  );
}
