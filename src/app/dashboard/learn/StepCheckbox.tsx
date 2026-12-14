"use client";

import { useState, useTransition } from "react";
import { toggleLearningStep } from "./actions";

export default function StepCheckbox({ pathKey, stepKey, done, label }: { pathKey: string; stepKey: string; done: boolean; label: string }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <div>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          defaultChecked={done}
          disabled={pending}
          onChange={(e) => {
            setError(null);
            startTransition(async () => {
              try {
                await toggleLearningStep(pathKey, stepKey, e.target.checked);
              } catch (err) {
                setError(err instanceof Error ? err.message : "Something went wrong.");
              }
            });
          }}
          className="h-4 w-4"
        />
        <span className={done ? "text-foreground/50 line-through" : "text-foreground/80"}>{label}</span>
      </label>
      {error && <p className="ml-6 text-xs text-danger-foreground">{error}</p>}
    </div>
  );
}
