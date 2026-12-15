"use client";

import { useState } from "react";

const ZONES = [
  { label: "Lisbon (UTC+0)", offset: 0 },
  { label: "London (UTC+0)", offset: 0 },
  { label: "Warsaw (UTC+1)", offset: 1 },
  { label: "Lagos (UTC+1)", offset: 1 },
  { label: "Nairobi (UTC+3)", offset: 3 },
  { label: "Mumbai (UTC+5:30)", offset: 5.5 },
  { label: "Manila (UTC+8)", offset: 8 },
  { label: "Singapore (UTC+8)", offset: 8 },
  { label: "Sydney (UTC+11)", offset: 11 },
  { label: "São Paulo (UTC-3)", offset: -3 },
  { label: "Mexico City (UTC-6)", offset: -6 },
  { label: "New York (UTC-5)", offset: -5 },
  { label: "Toronto (UTC-5)", offset: -5 },
  { label: "Los Angeles (UTC-8)", offset: -8 },
];

function fmt(hour: number) {
  const h = Math.floor(((hour % 24) + 24) % 24);
  const m = Math.round((hour % 1) * 60);
  return `${String(h).padStart(2, "0")}:${String(Math.abs(m)).padStart(2, "0")}`;
}

export default function TimezoneOverlapTool() {
  const [you, setYou] = useState(0);
  const [team, setTeam] = useState(-5);

  const diff = team - you;
  const teamStartInYourTime = 9 - diff;
  const teamEndInYourTime = 17 - diff;
  const overlapStart = Math.max(9, teamStartInYourTime);
  const overlapEnd = Math.min(17, teamEndInYourTime);
  const overlapHours = Math.max(0, overlapEnd - overlapStart);

  const leftPct = Math.max(0, ((Math.max(overlapStart, 9) - 9) / 8) * 100);
  const widthPct = Math.max(0, ((Math.min(overlapEnd, 17) - Math.max(overlapStart, 9)) / 8) * 100);

  return (
    <div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-foreground/50">You are in</label>
          <select
            value={you}
            onChange={(e) => setYou(Number(e.target.value))}
            className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm focus:border-accent focus:outline-none"
          >
            {ZONES.map((z) => (
              <option key={z.label} value={z.offset}>
                {z.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-foreground/50">Team is in</label>
          <select
            value={team}
            onChange={(e) => setTeam(Number(e.target.value))}
            className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm focus:border-accent focus:outline-none"
          >
            {ZONES.map((z) => (
              <option key={z.label} value={z.offset}>
                {z.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className="mt-4 text-xs text-foreground/50">Shared working hours (9:00–17:00 each side)</p>
      <div className="relative mt-1.5 h-2.5 rounded-full bg-black/[0.06]">
        <div
          className="absolute top-0 h-2.5 rounded-full bg-accent"
          style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
        />
      </div>

      <p className="mt-2 text-sm font-medium">
        {overlapHours > 0
          ? `${Math.round(overlapHours * 10) / 10} hour${overlapHours === 1 ? "" : "s"} overlap: ${fmt(overlapStart)}–${fmt(overlapEnd)} your time`
          : "No overlap in a standard 9:00–17:00 day."}
      </p>
      <p className="mt-2 text-xs text-foreground/40">
        Fixed UTC offsets — doesn&apos;t adjust for daylight saving, so double-check around clock-change
        season.
      </p>
    </div>
  );
}
