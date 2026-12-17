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
        className="flex w-full flex-col items-center justify-center gap-2.5 rounded-[20px] border-2 border-dashed border-input-border bg-background px-6 py-11 text-center transition-colors hover:border-accent/40 disabled:opacity-60"
      >
        <span className="flex h-[52px] w-[52px] items-center justify-center rounded-[14px] bg-accent-soft text-accent">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 16V4M7 9l5-5 5 5M4 16v4h16v-4" />
          </svg>
        </span>
        {uploadedName ? (
          <p className="text-[17px] font-semibold text-foreground">Uploaded: {uploadedName}</p>
        ) : (
          <p className="text-[17px] font-semibold text-foreground">Drop your CV here, or choose a file</p>
        )}
        <p className="text-[13px] text-muted">PDF or Word, up to 5 MB</p>
        <span className="mt-1 rounded-xl border border-input-border bg-white px-4 py-2 text-xs font-medium text-foreground">
          {pending ? "Uploading…" : uploadedName ? "Choose a different file" : "Choose file"}
        </span>
      </button>
      {error && <p className="mt-2 text-xs text-danger-foreground">{error}</p>}
      {path && <AutoFillFromCvButton storagePath={path} />}
    </form>
  );
}
