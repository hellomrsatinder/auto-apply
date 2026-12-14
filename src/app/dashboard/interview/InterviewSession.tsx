"use client";

import { useRef, useState, useTransition } from "react";
import { CATEGORIES, QUESTION_BANK } from "./questions";
import { getInterviewFeedback } from "./actions";

const FILLER_WORDS = ["um", "uh", "like", "you know", "actually", "basically", "i mean"];

function countFillers(text: string): number {
  const lower = text.toLowerCase();
  return FILLER_WORDS.reduce((sum, w) => sum + (lower.match(new RegExp(`\\b${w}\\b`, "g"))?.length ?? 0), 0);
}

type RecognitionLike = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
};

export default function InterviewSession() {
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const questions = QUESTION_BANK.filter((q) => q.category === category);
  const question = questions[questionIndex] ?? questions[0];

  const [recording, setRecording] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [durationSec, setDurationSec] = useState(0);
  const [supported, setSupported] = useState(true);
  const recognitionRef = useRef<RecognitionLike | null>(null);

  const [feedback, setFeedback] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [note, setNote] = useState<string | null>(null);

  function handleStart() {
    const Recognition =
      (window as unknown as { SpeechRecognition?: new () => RecognitionLike; webkitSpeechRecognition?: new () => RecognitionLike })
        .SpeechRecognition ??
      (window as unknown as { webkitSpeechRecognition?: new () => RecognitionLike }).webkitSpeechRecognition;
    if (!Recognition) {
      setSupported(false);
      return;
    }
    const recognition = new Recognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";
    recognition.onresult = (event) => {
      let full = "";
      for (let i = 0; i < event.results.length; i++) full += event.results[i][0].transcript + " ";
      setTranscript(full.trim());
    };
    recognition.onerror = () => setSupported(false);
    recognitionRef.current = recognition;
    setTranscript("");
    setFeedback(null);
    setStartedAt(Date.now());
    setRecording(true);
    recognition.start();
  }

  function handleStop() {
    recognitionRef.current?.stop();
    setRecording(false);
    if (startedAt) setDurationSec(Math.max(1, Math.round((Date.now() - startedAt) / 1000)));
  }

  function handleFeedback() {
    setNote(null);
    startTransition(async () => {
      const result = await getInterviewFeedback(question.text, transcript);
      if (result) setFeedback(result);
      else setNote("No AI provider key is configured yet - add one in admin settings to use this.");
    });
  }

  const wordCount = transcript ? transcript.trim().split(/\s+/).length : 0;
  const wpm = durationSec > 0 ? Math.round((wordCount / durationSec) * 60) : 0;
  const fillers = countFillers(transcript);

  return (
    <div>
      <div className="flex gap-2">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => {
              setCategory(c);
              setQuestionIndex(0);
            }}
            className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
              category === c ? "bg-accent text-accent-foreground" : "bg-background text-foreground/70 hover:bg-black/[0.05]"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="mt-4 rounded-xl border border-black/[0.06] bg-white p-5 shadow-sm">
        <div className="flex items-start justify-between gap-3">
          <p className="font-medium">{question.text}</p>
          <button
            onClick={() => setQuestionIndex((i) => (i + 1) % questions.length)}
            className="shrink-0 text-xs font-medium text-accent hover:underline"
          >
            Next question
          </button>
        </div>

        {!supported && (
          <p className="mt-3 text-sm text-danger-foreground">
            Speech recognition isn&apos;t available in this browser - try Chrome or Edge.
          </p>
        )}

        <div className="mt-4 flex items-center gap-2">
          {!recording ? (
            <button
              onClick={handleStart}
              className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover"
            >
              Start answering
            </button>
          ) : (
            <button
              onClick={handleStop}
              className="rounded-md bg-danger-foreground px-4 py-2 text-sm font-medium text-white shadow-sm transition-all"
            >
              Stop recording
            </button>
          )}
          {recording && <span className="text-sm text-foreground/60">Listening…</span>}
        </div>

        {transcript && (
          <div className="mt-4 rounded-lg bg-background p-3 text-sm text-foreground/70">
            <p className="whitespace-pre-line">{transcript}</p>
          </div>
        )}

        {!recording && transcript && (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { value: durationSec, label: "Seconds" },
              { value: wordCount, label: "Words" },
              { value: wpm, label: "Words / min" },
              { value: fillers, label: "Filler words" },
            ].map((t) => (
              <div key={t.label} className="rounded-lg border border-black/[0.06] p-3 text-center">
                <p className="text-xl font-semibold">{t.value}</p>
                <p className="text-xs text-foreground/50">{t.label}</p>
              </div>
            ))}
          </div>
        )}

        {!recording && transcript && (
          <div className="mt-4">
            <button
              disabled={pending}
              onClick={handleFeedback}
              className="rounded-md border border-black/10 px-4 py-2 text-sm font-medium transition-colors hover:bg-black/[0.03] disabled:opacity-50"
            >
              {pending ? "Thinking…" : "Get AI feedback"}
            </button>
            {note && <p className="mt-2 text-xs text-foreground/50">{note}</p>}
            {feedback && <p className="mt-3 whitespace-pre-line rounded-lg bg-accent-soft p-3 text-sm text-foreground/80">{feedback}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
