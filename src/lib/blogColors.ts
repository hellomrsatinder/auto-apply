// Purely decorative background per category - not derived from any real
// attribute beyond the category name, so a new category just gets the next
// color in the cycle rather than a fixed, meaningful mapping.
const PALETTE = ["bg-accent-soft", "bg-emerald-50", "bg-amber-50", "bg-rose-50", "bg-sky-50"];

export function categoryColor(category: string | null) {
  if (!category) return "bg-background";
  let hash = 0;
  for (let i = 0; i < category.length; i++) hash = (hash * 31 + category.charCodeAt(i)) >>> 0;
  return PALETTE[hash % PALETTE.length];
}
