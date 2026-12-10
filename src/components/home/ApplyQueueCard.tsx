export type ApplyQueueCardProps = {
  items: { label: string; status: "Ready" | "Tailoring…" | "Review" }[];
  reviewCount: number;
};

const STATUS_COLOR: Record<ApplyQueueCardProps["items"][number]["status"], string> = {
  Ready: "text-success-foreground",
  "Tailoring…": "text-warning-foreground",
  Review: "text-accent",
};

export default function ApplyQueueCard({ items, reviewCount }: ApplyQueueCardProps) {
  return (
    <div className="animate-fade-in-up rounded-2xl bg-white p-5 text-left shadow-xl">
      <h3 className="font-semibold text-foreground">Apply queue</h3>
      <div className="mt-3 flex flex-col gap-2.5">
        {items.map((item) => (
          <div key={item.label} className="flex items-center justify-between gap-3 text-sm">
            <span className="min-w-0 truncate text-foreground/70">{item.label}</span>
            <span className={`shrink-0 font-medium ${STATUS_COLOR[item.status]}`}>{item.status}</span>
          </div>
        ))}
      </div>
      <button
        type="button"
        className="mt-4 rounded-full bg-accent-soft px-3.5 py-1.5 text-xs font-semibold text-accent"
      >
        Review &amp; send {reviewCount}
      </button>
    </div>
  );
}
