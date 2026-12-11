"use client";

import { useTransition } from "react";
import { setNotificationPreference } from "./actions";

export default function PreferenceToggle({
  eventType,
  channel,
  checked,
}: {
  eventType: string;
  channel: "in_app" | "email";
  checked: boolean;
}) {
  const [pending, startTransition] = useTransition();
  return (
    <input
      type="checkbox"
      defaultChecked={checked}
      disabled={pending}
      onChange={(e) => startTransition(() => setNotificationPreference(eventType, channel, e.target.checked))}
      className="h-4 w-4"
    />
  );
}
