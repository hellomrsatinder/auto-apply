// Shared pill-style choice controls for the onboarding wizard. These are
// plain radio/checkbox inputs styled as chips via the `has-[:checked]`
// variant (same trick the alerts step already used) - no client JS needed,
// so these stay server components and submit through normal form actions.

type ChipOption = { value: string; label: string };

const chipClass =
  "cursor-pointer rounded-full border border-input-border bg-white px-4 py-2.5 text-sm font-medium text-foreground transition-colors has-[:checked]:border-accent has-[:checked]:bg-accent has-[:checked]:text-accent-foreground";

export function ChipGroup({
  name,
  options,
  defaultValue,
}: {
  name: string;
  options: ChipOption[];
  defaultValue?: string;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => (
        <label key={opt.value} className={chipClass}>
          <input type="radio" name={name} value={opt.value} defaultChecked={defaultValue === opt.value} className="sr-only" />
          {opt.label}
        </label>
      ))}
    </div>
  );
}

export function ChipMultiGroup({
  name,
  options,
  defaultValues,
}: {
  name: string;
  options: ChipOption[];
  defaultValues?: string[];
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => {
        const checked = defaultValues?.includes(opt.value);
        return (
          <label key={opt.value} className={chipClass}>
            <input type="checkbox" name={name} value={opt.value} defaultChecked={checked} className="peer sr-only" />
            <span className="hidden peer-checked:inline">✓ </span>
            {opt.label}
          </label>
        );
      })}
    </div>
  );
}

export function ToggleRow({
  name,
  label,
  caption,
  defaultChecked,
}: {
  name: string;
  label: string;
  caption?: string;
  defaultChecked?: boolean;
}) {
  return (
    <label className="flex items-center justify-between gap-4 rounded-2xl border border-border px-[18px] py-4">
      <span className="flex flex-1 flex-col gap-0.5">
        <span className="text-[15px] font-semibold text-foreground">{label}</span>
        {caption && <span className="text-[13px] leading-relaxed text-muted">{caption}</span>}
      </span>
      <span className="relative inline-flex h-[30px] w-[52px] flex-none items-center rounded-full bg-switch-track-off p-[3px] transition-colors has-[:checked]:bg-accent">
        <input type="checkbox" name={name} value="on" defaultChecked={defaultChecked} className="peer sr-only" />
        <span className="h-6 w-6 rounded-full bg-white transition-transform peer-checked:translate-x-[22px]" />
      </span>
    </label>
  );
}
