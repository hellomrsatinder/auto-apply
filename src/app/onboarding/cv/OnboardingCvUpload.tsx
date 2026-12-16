"use client";

import { useRef, useState, useTransition } from "react";
import { uploadResume } from "@/app/dashboard/cv/actions";
import AutoFillFromCvButton from "@/app/dashboard/cv/AutoFillFromCvButton";

export default function OnboardingCvUpload({
  existingFilename,
  existingPath,
}: {
  existingFilename: string | null;
  existingPath: string | null;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [uploadedName, setUploadedName] = useState<string | null>(existingFilename);
  const [path, setPath] = useState<string | null>(existingPath);

  function handleSubmit(formData: FormData) {
    setError(null);
    const file = formData.get("file") as File | null;
    startTransition(async () => {
      const result = await uploadResume(formData);
      if (result.error) setError(result.error);
      else {
        setUploadedName(file?.name ?? uploadedName);
        if (result.path) setPath(result.path);
        formRef.current?.reset();
      }
    });
  }

  return (
    <form ref={formRef} action={handleSubmit}>
      <input
        ref={inputRef}
        type="file"
        name="file"
        required
        accept=".pdf,.doc,.docx"
        className="hidden"
        onChange={(e) => e.target.form && handleSubmit(new FormData(e.target.form))}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={pending}
        className="flex w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-black/15 bg-black/[0.02] px-4 py-10 text-center transition-colors hover:border-accent/40 hover:bg-accent-soft disabled:opacity-60"
      >
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-foreground/30">
          <path d="M12 16V4m0 0 4 4m-4-4-4 4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {uploadedName ? (
          <p className="text-sm font-medium text-foreground/70">Uploaded: {uploadedName}</p>
        ) : (
          <p className="text-sm text-foreground/40">PDF or DOCX, up to 5MB</p>
        )}
        <span className="mt-1 rounded-full border border-black/10 bg-white px-4 py-1.5 text-xs font-medium text-foreground/70">
          {pending ? "Uploading…" : uploadedName ? "Choose a different file" : "Choose file"}
        </span>
      </button>
      {error && <p className="mt-2 text-xs text-danger-foreground">{error}</p>}
      {path && <AutoFillFromCvButton storagePath={path} />}
    </form>
  );
}
