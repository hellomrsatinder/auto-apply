// Shared pill-style choice controls for the onboarding wizard. These are
// plain radio/checkbox inputs styled as chips via the `has-[:checked]`
// variant (same trick the alerts step already used) - no client JS needed,
// so these stay server components and submit through normal form actions.

type ChipOption = { value: string; label: string };

const chipClass =
  "cursor-pointer rounded-full border border-black/10 px-4 py-2 text-sm font-medium text-foreground/60 transition-colors has-[:checked]:border-accent/30 has-[:checked]:bg-accent-soft has-[:checked]:text-accent";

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
      {options.map((opt) => (
        <label key={opt.value} className={chipClass}>
          <input
            type="checkbox"
            name={name}
            value={opt.value}
            defaultChecked={defaultValues?.includes(opt.value)}
            className="sr-only"
          />
          {opt.label}
        </label>
      ))}
    </div>
  );
}

export function CheckboxRow({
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
    <label className="flex items-start gap-3 rounded-xl border border-black/10 px-4 py-3 text-sm has-[:checked]:border-accent/30 has-[:checked]:bg-accent-soft/40">
      <input
        type="checkbox"
        name={name}
        value="on"
        defaultChecked={defaultChecked}
        className="mt-0.5 h-4 w-4 rounded border-black/20 text-accent focus:ring-accent"
      />
      <span>
        <span className="block font-medium text-foreground">{label}</span>
        {caption && <span className="mt-0.5 block text-xs text-foreground/50">{caption}</span>}
      </span>
    </label>
  );
}
