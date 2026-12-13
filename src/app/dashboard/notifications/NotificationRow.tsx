"use client";

import Link from "next/link";
import { useTransition } from "react";
import { markNotificationRead } from "./actions";

export type NotificationItem = {
  id: string;
  type: string;
  title: string;
  body: string | null;
  link: string | null;
  read_at: string | null;
  created_at: string;
};

export default function NotificationRow({ n }: { n: NotificationItem }) {
  const [pending, startTransition] = useTransition();
  const unread = !n.read_at;

  function handleOpen() {
    if (unread) startTransition(() => markNotificationRead(n.id).catch(() => {}));
  }

  const content = (
    <div
      className={`flex items-start gap-3 rounded-lg p-3 transition-colors ${
        unread ? "bg-accent-soft" : "hover:bg-surface"
      }`}
    >
      <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${unread ? "bg-accent" : "bg-transparent"}`} />
      <div className="min-w-0 flex-1">
        <p className="font-medium">{n.title}</p>
        {n.body && <p className="text-sm text-foreground/60">{n.body}</p>}
        <p className="mt-0.5 text-xs text-foreground/40">{new Date(n.created_at).toLocaleTimeString()}</p>
      </div>
      {unread && !pending && <span className="shrink-0 text-xs font-medium text-accent">New</span>}
    </div>
  );

  if (n.link) {
    return (
      <Link href={n.link} onClick={handleOpen} className="block">
        {content}
      </Link>
    );
  }
  return <button onClick={handleOpen} className="block w-full text-left">{content}</button>;
}
