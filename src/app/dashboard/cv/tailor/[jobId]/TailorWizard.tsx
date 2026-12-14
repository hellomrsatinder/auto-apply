"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { tailorCvForJob, tailorForJob, type CvSuggestion } from "../../actions";

type Version = { storagePath: string; filename: string; createdAt: string };

type Step = "choose" | "tailor" | "review" | "apply";

const STEPS: { key: Step; label: string }[] = [
  { key: "choose", label: "Choose CV" },
  { key: "tailor", label: "Tailor" },
  { key: "review", label: "Review" },
  { key: "apply", label: "Apply" },
];

type Segment = { text: string; highlighted: boolean };

// Finds each suggestion's real position in the source text (not just
// trusting the AI's claimed location), drops any that overlap an
// earlier one, and walks the text once to build highlight/plain
// segments - checked suggestions render their `after` text highlighted,
// unchecked ones render the original `before` text untouched.
function buildSegments(resumeText: string, suggestions: CvSuggestion[], checked: boolean[]): Segment[] {
  const matches = suggestions
    .map((s, i) => {
      const start = resumeText.indexOf(s.before);
      if (start === -1) return null;
      return { start, end: start + s.before.length, before: s.before, after: s.after, checked: checked[i] };
    })
    .filter((m): m is NonNullable<typeof m> => m !== null)
    .sort((a, b) => a.start - b.start);

  const clean: typeof matches = [];
  let lastEnd = -1;
  for (const m of matches) {
    if (m.start >= lastEnd) {
      clean.push(m);
      lastEnd = m.end;
    }
  }

  const segments: Segment[] = [];
  let cursor = 0;
  for (const m of clean) {
    if (m.start > cursor) segments.push({ text: resumeText.slice(cursor, m.start), highlighted: false });
    segments.push({ text: m.checked ? m.after : m.before, highlighted: m.checked });
    cursor = m.end;
  }
  if (cursor < resumeText.length) segments.push({ text: resumeText.slice(cursor), highlighted: false });
  return segments;
}

export default function TailorWizard({
  jobId,
  jobTitle,
  companyName,
  activeResumePath,
  versions,
  initialGenerationsThisMonth,
  generationsLimit,
}: {
  jobId: string;
  jobTitle: string;
  companyName: string;
  activeResumePath: string | null;
  versions: Version[];
  initialGenerationsThisMonth: number;
  generationsLimit: number;
}) {
  const [step, setStep] = useState<Step>("choose");
  const [selectedPath, setSelectedPath] = useState<string | null>(activeResumePath);
  const [tab, setTab] = useState<"cv" | "cover-letter">("cv");

  const [pending, startTransition] = useTransition();
  const [note, setNote] = useState<string | null>(null);
  const [cvResult, setCvResult] = useState<{
    originalScore: number;
    tailoredScore: number;
    suggestions: CvSuggestion[];
    resumeText: string;
    generationsThisMonth: number;
  } | null>(null);
  const [checked, setChecked] = useState<boolean[]>([]);

  const [coverLetterDraft, setCoverLetterDraft] = useState("");
  const [coverLetterNote, setCoverLetterNote] = useState<string | null>(null);
  const [coverLetterPending, startCoverLetterTransition] = useTransition();

  const generationsThisMonth = cvResult?.generationsThisMonth ?? initialGenerationsThisMonth;
  const remaining = Math.max(0, generationsLimit - generationsThisMonth);

  function runGenerate() {
    if (!selectedPath) return;
    setNote(null);
    startTransition(async () => {
      const outcome = await tailorCvForJob(jobId, selectedPath === activeResumePath ? undefined : selectedPath);
      if (!outcome.ok) {
        setNote(outcome.note);
        return;
      }
      setCvResult(outcome.result);
      setChecked(outcome.result.suggestions.map(() => true));
      setStep("tailor");
    });
  }

  function runCoverLetter() {
    setCoverLetterNote(null);
    startCoverLetterTransition(async () => {
      const result = await tailorForJob(jobId);
      if (result.draft) setCoverLetterDraft(result.draft);
      else setCoverLetterNote(result.note ?? "No AI provider key is configured yet - add one in admin settings to use this.");
    });
  }

  const checkedPoints = useMemo(
    () => (cvResult?.suggestions ?? []).reduce((sum, s, i) => sum + (checked[i] ? s.points : 0), 0),
    [cvResult, checked],
  );
  const displayedScore = cvResult ? Math.min(100, cvResult.originalScore + checkedPoints) : 0;
  const acceptedCount = checked.filter(Boolean).length;

  const segments = useMemo(
    () => (cvResult ? buildSegments(cvResult.resumeText, cvResult.suggestions, checked) : []),
    [cvResult, checked],
  );

  const tailoredCvText = useMemo(() => segments.map((s) => s.text).join(""), [segments]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href={`/jobs/${jobId}`} className="text-sm text-foreground/60 hover:text-accent">
          ← Back to {jobTitle} · {companyName}
        </Link>
        <span className="text-xs text-foreground/50">
          {remaining} of {generationsLimit} free CVs left this month
        </span>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        {STEPS.map((s, i) => {
          const currentIndex = STEPS.findIndex((x) => x.key === step);
          const done = i < currentIndex;
          const active = s.key === step;
          return (
            <div key={s.key} className="flex items-center gap-2">
              <span
                className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium ${
                  active
                    ? "bg-accent text-accent-foreground"
                    : done
                      ? "bg-success-bg text-success-foreground"
                      : "bg-background text-foreground/50"
                }`}
              >
                {done ? "✓" : i + 1} {s.label}
              </span>
              {i < STEPS.length - 1 && <span className="text-foreground/20">—</span>}
            </div>
          );
        })}
      </div>

      {step === "choose" && (
        <div className="mt-6 max-w-xl rounded-2xl border border-black/[0.06] bg-white p-6 shadow-sm">
          <h1 className="text-xl font-semibold tracking-tight">Choose a CV to tailor</h1>
          {versions.length === 0 ? (
            <p className="mt-2 text-sm text-foreground/60">
              You haven&apos;t uploaded a CV yet.{" "}
              <Link href="/dashboard/cv" className="font-medium text-accent hover:underline">
                Upload one
              </Link>{" "}
              first, then come back here.
            </p>
          ) : (
            <>
              <p className="mt-1 text-sm text-foreground/60">Pick which upload to tailor for this job.</p>
              <div className="mt-4 flex flex-col gap-2">
                {versions.map((v) => (
                  <button
                    key={v.storagePath}
                    type="button"
                    onClick={() => setSelectedPath(v.storagePath)}
                    className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left text-sm transition-colors ${
                      selectedPath === v.storagePath
                        ? "border-accent bg-accent-soft"
                        : "border-black/[0.08] hover:bg-black/[0.02]"
                    }`}
                  >
                    <span className="font-medium">{v.filename}</span>
                    <span className="text-xs text-foreground/50">{new Date(v.createdAt).toLocaleDateString()}</span>
                  </button>
                ))}
              </div>
              <button
                type="button"
                disabled={!selectedPath || pending}
                onClick={runGenerate}
                className="mt-5 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground transition-all hover:bg-accent-hover disabled:opacity-50"
              >
                {pending ? "Generating…" : "Use this CV"}
              </button>
              {note && <p className="mt-2 text-xs text-danger-foreground">{note}</p>}
            </>
          )}
        </div>
      )}

      {step === "tailor" && cvResult && (
        <div className="mt-6">
          <h1 className="text-2xl font-bold tracking-tight">Generate my CV for this job</h1>
          <p className="mt-1 text-sm text-foreground/60">
            Built from your CV and {companyName}&apos;s job description. You approve every change.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-[320px_1fr]">
            <div className="space-y-5">
              <div className="rounded-2xl border border-black/[0.06] bg-white p-5 shadow-sm">
                <div className="flex items-center gap-4">
                  <div
                    className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-full"
                    style={{ background: `conic-gradient(var(--success-foreground) ${displayedScore * 3.6}deg, var(--border) 0deg)` }}
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-sm font-bold">
                      {displayedScore}
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-semibold">Estimated match for this job</p>
                    <p className="mt-0.5 text-lg font-bold">
                      {cvResult.originalScore} → {displayedScore}
                    </p>
                    <p className="text-xs text-foreground/50">
                      +{displayedScore - cvResult.originalScore} from {acceptedCount} accepted change
                      {acceptedCount === 1 ? "" : "s"}
                    </p>
                  </div>
                </div>
                <p className="mt-3 text-[11px] text-foreground/40">
                  AI estimate of how well your CV matches this posting - not the deterministic skill-match score used
                  elsewhere on the site.
                </p>
              </div>

              <div className="rounded-2xl border border-black/[0.06] bg-white p-5 shadow-sm">
                <h2 className="text-sm font-semibold">Suggested changes</h2>
                <div className="mt-3 flex flex-col gap-2.5">
                  {cvResult.suggestions.map((s, i) => (
                    <label
                      key={i}
                      className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-black/[0.06] px-3 py-2.5 text-sm hover:bg-black/[0.02]"
                    >
                      <input
                        type="checkbox"
                        checked={checked[i] ?? false}
                        onChange={(e) =>
                          setChecked((prev) => prev.map((c, idx) => (idx === i ? e.target.checked : c)))
                        }
                        className="mt-0.5 h-4 w-4 shrink-0 accent-accent"
                      />
                      <span className="min-w-0">
                        <span className="flex items-center justify-between gap-2">
                          <span className="font-medium">{s.title}</span>
                          <span className="shrink-0 text-xs font-semibold text-success-foreground">+{s.points}</span>
                        </span>
                        {s.detail && <span className="mt-0.5 block text-xs text-foreground/50">{s.detail}</span>}
                      </span>
                    </label>
                  ))}
                  {cvResult.suggestions.length === 0 && (
                    <p className="text-xs text-foreground/50">
                      The AI didn&apos;t find a verifiable, specific edit to suggest this time.
                    </p>
                  )}
                </div>
                <p className="mt-3 text-[11px] text-foreground/40">
                  We only reword what&apos;s already in your CV. Text in [brackets] is a placeholder for you to
                  confirm or change.
                </p>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between gap-3">
                <div className="flex rounded-full border border-black/10 p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setTab("cv")}
                    className={`rounded-full px-3 py-1.5 font-semibold transition-colors ${
                      tab === "cv" ? "bg-accent text-accent-foreground" : "text-foreground/60"
                    }`}
                  >
                    Tailored CV
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTab("cover-letter");
                      if (!coverLetterDraft && !coverLetterPending) runCoverLetter();
                    }}
                    className={`rounded-full px-3 py-1.5 font-semibold transition-colors ${
                      tab === "cover-letter" ? "bg-accent text-accent-foreground" : "text-foreground/60"
                    }`}
                  >
                    Cover letter
                  </button>
                </div>
                {tab === "cv" && (
                  <span className="flex items-center gap-1.5 text-xs text-foreground/50">
                    <span className="h-3 w-3 rounded bg-success-bg" /> Changed for this job
                  </span>
                )}
              </div>

              {tab === "cv" ? (
                <div className="mt-3 rounded-2xl bg-accent-soft p-6">
                  <div className="rounded-xl bg-white p-6 shadow-sm">
                    <pre className="font-sans text-sm whitespace-pre-wrap text-foreground">
                      {segments.map((seg, i) => (
                        <span key={i} className={seg.highlighted ? "rounded bg-success-bg px-0.5" : undefined}>
                          {seg.text}
                        </span>
                      ))}
                    </pre>
                  </div>
                </div>
              ) : (
                <div className="mt-3 rounded-2xl bg-accent-soft p-6">
                  <div className="rounded-xl bg-white p-6 shadow-sm">
                    {coverLetterPending && <p className="text-sm text-foreground/50">Drafting…</p>}
                    {coverLetterNote && <p className="text-sm text-foreground/50">{coverLetterNote}</p>}
                    {coverLetterDraft && (
                      <textarea
                        value={coverLetterDraft}
                        onChange={(e) => setCoverLetterDraft(e.target.value)}
                        rows={16}
                        className="w-full text-sm whitespace-pre-wrap focus:outline-none"
                      />
                    )}
                  </div>
                </div>
              )}

              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  onClick={() => setStep("review")}
                  className="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground transition-all hover:bg-accent-hover"
                >
                  Continue to review →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {step === "review" && cvResult && (
        <div className="mt-6 rounded-2xl border border-black/[0.06] bg-white p-6 shadow-sm">
          <h1 className="text-xl font-semibold tracking-tight">Review before you apply</h1>
          <p className="mt-1 text-sm text-foreground/60">
            Copy whichever one you&apos;ll use - nothing here is sent anywhere automatically.
          </p>
          <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div>
              <h2 className="text-sm font-semibold">Tailored CV</h2>
              <textarea
                readOnly
                value={tailoredCvText}
                rows={16}
                className="mt-2 w-full rounded-md border border-black/10 bg-background px-3 py-2 text-xs whitespace-pre-wrap"
              />
            </div>
            <div>
              <h2 className="text-sm font-semibold">Cover letter</h2>
              {coverLetterDraft ? (
                <textarea
                  readOnly
                  value={coverLetterDraft}
                  rows={16}
                  className="mt-2 w-full rounded-md border border-black/10 bg-background px-3 py-2 text-xs whitespace-pre-wrap"
                />
              ) : (
                <p className="mt-2 text-sm text-foreground/50">
                  Not drafted yet -{" "}
                  <button type="button" onClick={runCoverLetter} className="font-medium text-accent hover:underline">
                    draft one
                  </button>
                  .
                </p>
              )}
            </div>
          </div>
          <div className="mt-5 flex justify-between">
            <button type="button" onClick={() => setStep("tailor")} className="text-sm font-medium text-foreground/60 hover:text-foreground">
              ← Back to suggestions
            </button>
            <button
              type="button"
              onClick={() => setStep("apply")}
              className="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground transition-all hover:bg-accent-hover"
            >
              Continue →
            </button>
          </div>
        </div>
      )}

      {step === "apply" && (
        <div className="mt-6 max-w-xl rounded-2xl border border-black/[0.06] bg-white p-6 shadow-sm">
          <h1 className="text-xl font-semibold tracking-tight">You&apos;re ready to apply</h1>
          <p className="mt-2 text-sm text-foreground/60">
            Copy your tailored CV and cover letter from the review step, then head back to the job to apply - how you
            apply depends on how {companyName} accepts applications.
          </p>
          <Link
            href={`/jobs/${jobId}`}
            className="mt-5 inline-block rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground transition-all hover:bg-accent-hover"
          >
            Back to {jobTitle} →
          </Link>
        </div>
      )}
    </div>
  );
}
