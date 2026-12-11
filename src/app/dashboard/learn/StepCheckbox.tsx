"use client";

import { useTransition } from "react";
import { toggleLearningStep } from "./actions";

export default function StepCheckbox({ pathKey, stepKey, done, label }: { pathKey: string; stepKey: string; done: boolean; label: string }) {
  const [pending, startTransition] = useTransition();
  return (
    <label className="flex items-center gap-2 text-sm">
      <input
        type="checkbox"
        defaultChecked={done}
        disabled={pending}
        onChange={(e) => startTransition(() => toggleLearningStep(pathKey, stepKey, e.target.checked))}
        className="h-4 w-4"
      />
      <span className={done ? "text-foreground/50 line-through" : "text-foreground/80"}>{label}</span>
    </label>
  );
}
