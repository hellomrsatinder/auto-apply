"use client";

import { useState, useTransition } from "react";
import { addAdRevenueEntry } from "./actions";

export default function AddRevenueForm() {
  const [pending, startTransition] = useTransition();
  const [amount, setAmount] = useState("");
  const [source, setSource] = useState("AdSense");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [note, setNote] = useState("");

  return (
    <div className="flex flex-wrap items-end gap-2">
      <div>
        <label className="block text-xs text-foreground/60">Amount (USD)</label>
        <input
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="12.50"
          className="w-24 rounded-md border border-black/10 bg-white px-2 py-1 text-sm transition-colors focus:border-accent focus:outline-none"
        />
      </div>
      <div>
        <label className="block text-xs text-foreground/60">Source</label>
        <input
          value={source}
          onChange={(e) => setSource(e.target.value)}
          className="w-32 rounded-md border border-black/10 bg-white px-2 py-1 text-sm transition-colors focus:border-accent focus:outline-none"
        />
      </div>
      <div>
        <label className="block text-xs text-foreground/60">Period start</label>
        <input
          type="date"
          value={start}
          onChange={(e) => setStart(e.target.value)}
          className="rounded-md border border-black/10 bg-white px-2 py-1 text-sm transition-colors focus:border-accent focus:outline-none"
        />
      </div>
      <div>
        <label className="block text-xs text-foreground/60">Period end</label>
        <input
          type="date"
          value={end}
          onChange={(e) => setEnd(e.target.value)}
          className="rounded-md border border-black/10 bg-white px-2 py-1 text-sm transition-colors focus:border-accent focus:outline-none"
        />
      </div>
      <div>
        <label className="block text-xs text-foreground/60">Note</label>
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className="w-40 rounded-md border border-black/10 bg-white px-2 py-1 text-sm transition-colors focus:border-accent focus:outline-none"
        />
      </div>
      <button
        disabled={pending || !amount || !start || !end}
        onClick={() =>
          startTransition(async () => {
            await addAdRevenueEntry(Math.round(parseFloat(amount) * 100), source, start, end, note);
            setAmount("");
            setNote("");
          })
        }
        className="rounded-md bg-accent px-3 py-1.5 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover hover:shadow disabled:opacity-50"
      >
        Log entry
      </button>
    </div>
  );
}
