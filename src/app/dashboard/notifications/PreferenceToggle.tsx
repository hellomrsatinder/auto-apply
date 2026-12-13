"use client";

import { useState, useTransition } from "react";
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
  const [error, setError] = useState<string | null>(null);

  return (
    <span>
      <input
        type="checkbox"
        defaultChecked={checked}
        disabled={pending}
        onChange={(e) => {
          setError(null);
          startTransition(async () => {
            try {
              await setNotificationPreference(eventType, channel, e.target.checked);
            } catch (err) {
              setError(err instanceof Error ? err.message : "Something went wrong.");
            }
          });
        }}
        className="h-4 w-4"
      />
      {error && <span className="ml-1 text-xs text-danger-foreground">{error}</span>}
    </span>
  );
}
