"use client";

import { useState } from "react";

const PATTERNS: { test: RegExp; label: string }[] = [
  {
    test: /\b(pay|buy)\b.{0,25}\b(upfront|first|equipment|starter kit|training)\b|send (it|the difference|the rest) back/i,
    label: "Asks you to pay or buy equipment before you're hired",
  },
  {
    test: /\btelegram\b|\bwhatsapp\b/i,
    label: "Interview or hiring happens only over chat apps like Telegram or WhatsApp",
  },
  {
    test: /wire transfer|western union|gift card|moneygram|cryptocurrency|bitcoin|crypto wallet/i,
    label: "Asks for payment by wire transfer, gift cards, or crypto",
  },
  {
    test: /no interview|hired immediately|instant hire|start (today|tomorrow) no experience/i,
    label: "Offers a job with no real interview",
  },
  {
    test: /personal email|gmail\.com|outlook\.com|yahoo\.com/i,
    label: "Uses a free personal email address instead of a company domain",
  },
];

export default function ScamCheckerTool() {
  const [text, setText] = useState("");
  const [checked, setChecked] = useState(false);

  const matches = checked ? PATTERNS.filter((p) => p.test.test(text)) : [];

  return (
    <div>
      <textarea
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setChecked(false);
        }}
        rows={5}
        placeholder="Paste the job message or email here…"
        className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm focus:border-accent focus:outline-none"
      />
      <div className="mt-3 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setChecked(true)}
          disabled={!text.trim()}
          className="rounded-full bg-accent px-4 py-2 text-sm font-medium text-accent-foreground transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          Check for warning signs
        </button>
        <p className="text-xs text-foreground/40">
          Checked in your browser — nothing you paste here is sent anywhere.
        </p>
      </div>

      {checked && (
        <div className="mt-4 rounded-lg bg-background p-4">
          {matches.length > 0 ? (
            <>
              <p className="text-sm font-semibold text-danger-foreground">Found {matches.length} warning sign{matches.length === 1 ? "" : "s"}</p>
              <ul className="mt-2 flex flex-col gap-1.5 text-sm">
                {matches.map((m) => (
                  <li key={m.label} className="flex items-start gap-2">
                    <span className="mt-0.5 text-danger-foreground">⚠</span>
                    {m.label}
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="text-sm font-medium text-success-foreground">
              No obvious red flags found in this check.
            </p>
          )}
          <p className="mt-3 border-t border-black/[0.06] pt-3 text-xs text-foreground/50">
            This is a basic keyword check, not a guarantee — it won&apos;t catch every scam, and a clean
            result isn&apos;t proof a job is real. Two things it can&apos;t detect from text alone: being
            asked for ID or bank details very early, and pay that&apos;s higher than{" "}
            <a href="/salaries" className="text-accent hover:underline">
              real listings
            </a>{" "}
            for the same role. Read the full{" "}
            <a href="/blog/how-to-spot-a-fake-remote-job-offer" className="text-accent hover:underline">
              guide on spotting fake job offers
            </a>
            .
          </p>
        </div>
      )}
    </div>
  );
}
