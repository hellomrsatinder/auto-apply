"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { improveWording, sendMessage } from "../actions";

export default function ReplyBox({ conversationId }: { conversationId: string }) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [pending, startTransition] = useTransition();
  const [improving, setImproving] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  function handleSend() {
    const body = text;
    setText("");
    setNote(null);
    startTransition(async () => {
      try {
        await sendMessage(conversationId, body);
        router.refresh();
      } catch (e) {
        setText(body);
        setNote(e instanceof Error ? e.message : "Message failed to send - try again.");
      }
    });
  }

  function handleImprove() {
    if (!text.trim()) return;
    setImproving(true);
    setNote(null);
    startTransition(async () => {
      const improved = await improveWording(text);
      if (improved) setText(improved);
      else setNote("No AI provider key is configured yet - add one in admin settings to use this.");
      setImproving(false);
    });
  }

  return (
    <div className="border-t border-black/[0.06] p-4">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Write a message…"
        rows={3}
        className="w-full resize-none rounded-md border border-black/10 bg-white px-3 py-2 text-sm focus:border-accent focus:outline-none"
      />
      {note && <p className="mt-1 text-xs text-foreground/50">{note}</p>}
      <div className="mt-2 flex items-center gap-2">
        <button
          disabled={pending || !text.trim()}
          onClick={handleImprove}
          className="rounded-md border border-black/10 px-3 py-1.5 text-sm transition-colors hover:bg-black/[0.03] disabled:opacity-50"
        >
          {improving ? "Improving…" : "Improve wording"}
        </button>
        <button
          disabled={pending || !text.trim()}
          onClick={handleSend}
          className="rounded-md bg-accent px-4 py-1.5 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover disabled:opacity-50"
        >
          Send
        </button>
      </div>
    </div>
  );
}
