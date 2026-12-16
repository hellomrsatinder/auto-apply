"use client";

import { useRef, useState, useTransition } from "react";
import { uploadResume } from "./actions";
import AutoFillFromCvButton from "./AutoFillFromCvButton";

export default function ResumeUploadForm({ resumeUrl }: { resumeUrl: string | null }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [path, setPath] = useState<string | null>(resumeUrl);

  function handleSubmit(formData: FormData) {
    setError(null);
    startTransition(async () => {
      const result = await uploadResume(formData);
      if (result.error) setError(result.error);
      else {
        if (result.path) setPath(result.path);
        formRef.current?.reset();
      }
    });
  }

  return (
    <div>
      <form ref={formRef} action={handleSubmit} className="flex flex-wrap items-center gap-2">
        <input
          type="file"
          name="file"
          required
          accept=".pdf,.doc,.docx"
          className="text-sm file:mr-2 file:rounded-md file:border file:border-black/10 file:bg-white file:px-3 file:py-1.5 file:text-sm"
        />
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-accent px-3 py-1.5 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover disabled:opacity-50"
        >
          {pending ? "Uploading…" : "Upload"}
        </button>
        {error && <p className="w-full text-xs text-danger-foreground">{error}</p>}
      </form>
      {path && <AutoFillFromCvButton storagePath={path} />}
    </div>
  );
}
