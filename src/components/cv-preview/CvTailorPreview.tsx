"use client";

import { useState } from "react";
import Link from "next/link";

const RADIUS = 26;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const SUGGESTED_CHANGES = [
  {
    title: "Lead the summary with your strongest skill",
    delta: 6,
    body: "This job mentions it several times. Your experience already shows it.",
  },
  {
    title: "Show the result of your biggest project",
    delta: 5,
    body: "Turns a duty into an outcome, with a number from you in [brackets].",
  },
  {
    title: "Mention relevant tools by name",
    delta: 4,
    body: "Pulled from the job description and your work history.",
  },
  {
    title: "Add that you mentor or lead others",
    delta: 3,
    body: "Only if it's true of you — nothing here is invented.",
  },
];

const LOOKS = ["Classic", "Modern", "Compact", "Bold"];

export default function CvTailorPreview({
  jobId,
  jobTitle,
  company,
  keywords,
}: {
  jobId: string;
  jobTitle: string;
  company: string;
  keywords: string[];
}) {
  const [checked, setChecked] = useState(SUGGESTED_CHANGES.map(() => true));
  const [tab, setTab] = useState<"cv" | "letter">("cv");
  const [look, setLook] = useState("Modern");

  const score = 74 + checked.reduce((sum, c, i) => sum + (c ? SUGGESTED_CHANGES[i].delta : 0), 0);
  const progress = Math.min(100, score) / 100;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-block rounded-full bg-accent-soft px-3 py-1 text-xs font-bold text-accent uppercase">
            Preview — not live yet
          </span>
          <h1 className="mt-3 text-2xl font-semibold tracking-tight">Generate my CV for this job</h1>
          <p className="mt-1 text-sm text-foreground/60">
            The idea: build this from your saved CV and {company}&apos;s job description for{" "}
            <span className="font-medium text-foreground">{jobTitle}</span>. You&apos;d approve every
            change before anything is used.
          </p>
        </div>
        <div className="flex items-center gap-1 text-xs font-medium text-foreground/40">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-success-bg text-success-foreground">✓</span>
          Choose CV
          <span className="mx-1">→</span>
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent text-white">2</span>
          <span className="text-foreground">Tailor</span>
          <span className="mx-1">→</span>
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-background">3</span>
          Review
          <span className="mx-1">→</span>
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-background">4</span>
          Apply
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[320px_1fr]">
        <div className="flex flex-col gap-4">
          <div className="animate-fade-in-up rounded-2xl border border-black/[0.06] bg-white p-5 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="relative flex h-16 w-16 shrink-0 items-center justify-center">
                <svg width="64" height="64" viewBox="0 0 64 64" className="-rotate-90">
                  <circle cx="32" cy="32" r={RADIUS} fill="none" stroke="var(--success-bg)" strokeWidth="6" />
                  <circle
                    cx="32"
                    cy="32"
                    r={RADIUS}
                    fill="none"
                    stroke="var(--success-foreground)"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={CIRCUMFERENCE}
                    strokeDashoffset={CIRCUMFERENCE * (1 - progress)}
                  />
                </svg>
                <span className="absolute text-lg font-bold text-foreground">{score}</span>
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">Match score for this job</p>
                <p className="mt-0.5 text-sm text-foreground/60">
                  74 → <span className="font-semibold text-success-foreground">{score}</span>
                </p>
                <p className="text-xs text-foreground/40">
                  +{score - 74} from {checked.filter(Boolean).length} accepted change
                  {checked.filter(Boolean).length === 1 ? "" : "s"}
                </p>
              </div>
            </div>
          </div>

          <div className="animate-fade-in-up rounded-2xl border border-black/[0.06] bg-white p-5 shadow-sm">
            <h2 className="text-sm font-semibold">Suggested changes</h2>
            <div className="mt-3 flex flex-col gap-3">
              {SUGGESTED_CHANGES.map((c, i) => (
                <label key={c.title} className="flex items-start gap-2.5">
                  <input
                    type="checkbox"
                    checked={checked[i]}
                    onChange={() =>
                      setChecked((prev) => prev.map((v, idx) => (idx === i ? !v : v)))
                    }
                    className="mt-0.5 h-4 w-4 shrink-0 rounded border-black/20 accent-accent"
                  />
                  <span className="min-w-0">
                    <span className="flex items-center gap-2 text-sm font-medium text-foreground">
                      {c.title}
                      <span className="shrink-0 text-xs font-semibold text-success-foreground">+{c.delta}</span>
                    </span>
                    <span className="mt-0.5 block text-xs text-foreground/50">{c.body}</span>
                  </span>
                </label>
              ))}
            </div>
            <p className="mt-3 border-t border-black/[0.04] pt-3 text-xs text-foreground/40">
              The idea: only reword what&apos;s already in your real CV. Numbers in [brackets] would be
              yours to confirm or change.
            </p>
          </div>

          {keywords.length > 0 && (
            <div className="animate-fade-in-up rounded-2xl border border-black/[0.06] bg-white p-5 shadow-sm">
              <h2 className="text-sm font-semibold">Keywords from the job</h2>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {keywords.map((k) => (
                  <span key={k} className="rounded-full bg-accent-soft px-2.5 py-1 text-xs font-medium text-accent">
                    {k}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="animate-fade-in-up rounded-2xl border border-black/[0.06] bg-white p-5 shadow-sm">
            <h2 className="text-sm font-semibold">Look</h2>
            <div className="mt-3 grid grid-cols-4 gap-2">
              {LOOKS.map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLook(l)}
                  className={`rounded-lg border-2 p-2 text-center text-xs font-medium transition-colors ${
                    look === l ? "border-accent text-accent" : "border-black/10 text-foreground/50"
                  }`}
                >
                  <span className="mb-1.5 block h-8 rounded bg-background" />
                  {l}
                </button>
              ))}
            </div>
            <label className="mt-4 block text-xs font-medium text-foreground/50">Length</label>
            <select className="mt-1 w-full rounded-full border border-black/10 bg-white px-3 py-1.5 text-sm">
              <option>1 page</option>
              <option>2 pages</option>
            </select>
            <label className="mt-3 flex items-center gap-2 text-sm text-foreground/70">
              <input type="checkbox" defaultChecked className="h-3.5 w-3.5 rounded border-black/20 accent-accent" />
              Remove photo and date of birth
            </label>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <div className="flex gap-1 rounded-full bg-background p-1 text-sm">
              <button
                type="button"
                onClick={() => setTab("cv")}
                className={`rounded-full px-4 py-1.5 font-medium transition-colors ${tab === "cv" ? "bg-accent text-white" : "text-foreground/60"}`}
              >
                Tailored CV
              </button>
              <button
                type="button"
                onClick={() => setTab("letter")}
                className={`rounded-full px-4 py-1.5 font-medium transition-colors ${tab === "letter" ? "bg-accent text-white" : "text-foreground/60"}`}
              >
                Cover letter
              </button>
            </div>
            <span className="flex items-center gap-1.5 text-xs text-foreground/40">
              <span className="h-2 w-2 rounded-full bg-success-foreground" />
              Changed for this job
            </span>
          </div>

          <div className="animate-fade-in-up mt-4 rounded-2xl border border-black/[0.06] bg-white p-8 shadow-sm">
            <p className="mb-4 text-xs text-foreground/40">
              Sample CV shown for design purposes — nothing here is generated from a real saved CV yet.
            </p>
            {tab === "cv" ? (
              <div className="font-serif">
                <h3 className="text-xl font-bold text-foreground">Sample Candidate</h3>
                <p className="text-sm font-medium text-accent">{jobTitle.replace(/^Senior |^Staff |^Lead /, "")}</p>
                <p className="mt-1 text-xs text-foreground/50">
                  City, Country · you@email.example · Open to remote
                </p>
                <hr className="my-4 border-black/10" />

                <p className="text-xs font-semibold tracking-wide text-foreground/40 uppercase">Summary</p>
                <p className="mt-1.5 rounded bg-success-bg px-2 py-1.5 text-sm text-foreground/80">
                  Experienced professional with a track record of shipping results relevant to{" "}
                  {company}&apos;s work.
                </p>

                <p className="mt-4 text-xs font-semibold tracking-wide text-foreground/40 uppercase">Experience</p>
                <div className="mt-1.5 text-sm">
                  <div className="flex items-baseline justify-between">
                    <p className="font-medium text-foreground">Most recent role · Most recent company</p>
                    <p className="text-xs text-foreground/40">2022 – now</p>
                  </div>
                  <ul className="mt-1 list-disc space-y-1 pl-4 text-foreground/70">
                    <li className="rounded bg-success-bg px-1">
                      Delivered a project with a result you measured, e.g. &ldquo;cut load time by
                      [38%]&rdquo;
                    </li>
                    <li>Collaborated across teams to ship reliable, maintained work</li>
                  </ul>
                </div>

                <p className="mt-4 text-xs font-semibold tracking-wide text-foreground/40 uppercase">Skills</p>
                <p className="mt-1.5 rounded bg-success-bg px-2 py-1.5 text-sm text-foreground/80">
                  {keywords.length > 0 ? keywords.join(", ") : "Skills relevant to this role"}
                </p>

                <p className="mt-4 text-xs font-semibold tracking-wide text-foreground/40 uppercase">Education</p>
                <p className="mt-1.5 text-sm text-foreground/70">Degree · University · Year</p>
              </div>
            ) : (
              <div className="font-serif text-sm text-foreground/70">
                <p>Dear {company} team,</p>
                <p className="mt-3">
                  The idea: a short, honest cover letter drafted from your real CV and this job&apos;s
                  description, written to be edited, not sent as-is.
                </p>
                <p className="mt-3">Sincerely,</p>
                <p>Sample Candidate</p>
              </div>
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-black/[0.06] bg-white p-4 shadow-sm">
            <div className="flex gap-2">
              <button type="button" className="rounded-full border border-black/10 px-3.5 py-2 text-sm text-foreground/60">
                ↓ PDF
              </button>
              <button type="button" className="rounded-full border border-black/10 px-3.5 py-2 text-sm text-foreground/60">
                ↓ Word
              </button>
              <button type="button" className="text-sm font-medium text-accent">
                Save to my CVs
              </button>
            </div>
            <Link
              href={`/jobs/${jobId}`}
              className="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-hover"
            >
              Back to the real apply flow →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
