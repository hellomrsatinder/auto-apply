"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { approveAndSendAutoApply, rejectAutoApply, updateAutoApplyDraft } from "./autoApplyActions";

export type AutoApplyItem = {
  id: string;
  jobTitle: string;
  companyName: string;
  recruiterEmail: string;
  draftSubject: string;
  draftBody: string;
};

function DraftCard({ item }: { item: AutoApplyItem }) {
  const router = useRouter();
  const [subject, setSubject] = useState(item.draftSubject);
  const [body, setBody] = useState(item.draftBody);
  const [dirty, setDirty] = useState(false);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleSave() {
    setError(null);
    startTransition(async () => {
      try {
        await updateAutoApplyDraft(item.id, subject, body);
        setDirty(false);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Couldn't save your edits.");
      }
    });
  }

  function handleApprove() {
    setError(null);
    startTransition(async () => {
      const result = await approveAndSendAutoApply(item.id);
      if (!result.ok) setError(result.message);
      router.refresh();
    });
  }

  function handleReject() {
    setError(null);
    startTransition(async () => {
      try {
        await rejectAutoApply(item.id);
        router.refresh();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Something went wrong.");
      }
    });
  }

  return (
    <div className="rounded-xl border border-black/[0.06] bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-medium">{item.jobTitle}</p>
          <p className="text-sm text-foreground/60">
            {item.companyName} · to <span className="font-mono">{item.recruiterEmail}</span>
          </p>
        </div>
      </div>

      <div className="mt-3 space-y-2">
        <input
          value={subject}
          onChange={(e) => {
            setSubject(e.target.value);
            setDirty(true);
          }}
          className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm font-medium focus:border-accent focus:outline-none"
        />
        <textarea
          value={body}
          onChange={(e) => {
            setBody(e.target.value);
            setDirty(true);
          }}
          rows={6}
          className="w-full resize-y rounded-md border border-black/10 bg-white px-3 py-2 text-sm focus:border-accent focus:outline-none"
        />
      </div>

      {error && <p className="mt-2 text-xs text-danger-foreground">{error}</p>}

      <div className="mt-3 flex items-center gap-2">
        {dirty && (
          <button
            disabled={pending}
            onClick={handleSave}
            className="rounded-md border border-black/10 px-3 py-1.5 text-xs font-medium transition-colors hover:bg-black/[0.03] disabled:opacity-50"
          >
            Save edits
          </button>
        )}
        <button
          disabled={pending || dirty}
          onClick={handleApprove}
          title={dirty ? "Save your edits first" : undefined}
          className="rounded-md bg-accent px-3 py-1.5 text-xs font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover disabled:opacity-50"
        >
          {pending ? "Sending…" : "Approve & send"}
        </button>
        <button
          disabled={pending}
          onClick={handleReject}
          className="rounded-md border border-red-600/30 px-3 py-1.5 text-xs text-red-600 transition-colors hover:bg-red-600/5 disabled:opacity-50"
        >
          Reject
        </button>
      </div>
    </div>
  );
}

export default function AutoApplyQueueList({ items }: { items: AutoApplyItem[] }) {
  if (items.length === 0) {
    return (
      <p className="text-sm text-foreground/60">
        No drafts waiting for review. Turn on auto-apply and connect your email in{" "}
        <a href="/dashboard/settings" className="text-accent underline-offset-2 hover:underline">
          Settings
        </a>{" "}
        to start getting matches here.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {items.map((item) => (
        <DraftCard key={item.id} item={item} />
      ))}
    </div>
  );
}
