"use client";

import { useRef, useState, useTransition } from "react";
import { connectEmailAccount, disconnectEmailAccount, sendTestEmail } from "./actions";

export type EmailConnectionStatus = {
  connected: boolean;
  maskedUsername: string;
  host: string;
  isVerified: boolean;
};

const COMMON_HOSTS = [
  { label: "Gmail", host: "smtp.gmail.com", port: 587 },
  { label: "Outlook / Microsoft 365", host: "smtp.office365.com", port: 587 },
  { label: "Yahoo", host: "smtp.mail.yahoo.com", port: 587 },
];

export default function EmailConnectionPanel({ status }: { status: EmailConnectionStatus | null }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  function handleConnect(formData: FormData) {
    setError(null);
    startTransition(async () => {
      const result = await connectEmailAccount(formData);
      if (result.error) setError(result.error);
      else formRef.current?.reset();
    });
  }

  function handleTest() {
    setTestResult(null);
    startTransition(async () => {
      setTestResult(await sendTestEmail());
    });
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-base font-semibold tracking-tight">Email account</h2>
        <p className="mt-1 text-sm text-foreground/60">
          Connect your own email account with an app password so auto-apply and follow-up emails send from your
          real address, not ours. Most providers (Gmail, Outlook, Yahoo) let you create an app password in their
          security settings — your normal login password won&apos;t work here.
        </p>
      </div>

      {status?.connected ? (
        <div className="rounded-xl border border-black/[0.06] bg-surface p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium">
                Connected · <span className="font-mono">{status.maskedUsername}</span> ({status.host})
              </p>
              <span
                className={`mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-medium ${
                  status.isVerified ? "bg-success-bg text-success-foreground" : "bg-warning-bg text-warning-foreground"
                }`}
              >
                {status.isVerified ? "Verified" : "Not verified yet — send a test email"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                disabled={pending}
                onClick={handleTest}
                className="rounded-md border border-black/10 px-3 py-1.5 text-xs font-medium transition-colors hover:bg-black/[0.03] disabled:opacity-50"
              >
                {pending ? "Sending…" : "Send test email"}
              </button>
              <button
                disabled={pending}
                onClick={() => {
                  if (confirm("Disconnect this email account? Auto-apply and follow-up emails will stop sending.")) {
                    startTransition(() => disconnectEmailAccount());
                  }
                }}
                className="rounded-md border border-red-600/30 px-3 py-1.5 text-xs text-red-600 transition-colors hover:bg-red-600/5 disabled:opacity-50"
              >
                Disconnect
              </button>
            </div>
          </div>
          {testResult && (
            <p className={`mt-2 text-xs ${testResult.ok ? "text-success-foreground" : "text-danger-foreground"}`}>
              {testResult.ok ? "✓" : "✗"} {testResult.message}
            </p>
          )}
        </div>
      ) : (
        <form ref={formRef} action={handleConnect} className="space-y-3 rounded-xl border border-black/[0.06] bg-surface p-4">
          <div className="flex flex-wrap gap-1.5">
            {COMMON_HOSTS.map((h) => (
              <button
                key={h.host}
                type="button"
                onClick={() => {
                  const hostInput = formRef.current?.elements.namedItem("smtpHost") as HTMLInputElement | null;
                  const portInput = formRef.current?.elements.namedItem("smtpPort") as HTMLInputElement | null;
                  if (hostInput) hostInput.value = h.host;
                  if (portInput) portInput.value = String(h.port);
                }}
                className="rounded-full border border-black/10 px-3 py-1 text-xs transition-colors hover:bg-black/[0.03]"
              >
                {h.label}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-[2fr_1fr]">
            <div>
              <label className="mb-1 block text-xs font-medium text-foreground/50">SMTP host</label>
              <input
                type="text"
                name="smtpHost"
                required
                placeholder="smtp.gmail.com"
                className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm focus:border-accent focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-foreground/50">Port</label>
              <input
                type="number"
                name="smtpPort"
                required
                defaultValue={587}
                className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm focus:border-accent focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-foreground/50">Email address</label>
            <input
              type="email"
              name="smtpUsername"
              required
              autoComplete="off"
              placeholder="you@gmail.com"
              className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm focus:border-accent focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-foreground/50">App password</label>
            <input
              type="password"
              name="smtpPassword"
              required
              autoComplete="off"
              className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm focus:border-accent focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-foreground/50">From name (optional)</label>
            <input
              type="text"
              name="fromName"
              placeholder="Your name"
              className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm focus:border-accent focus:outline-none"
            />
          </div>
          {error && <p className="text-sm text-danger-foreground">{error}</p>}
          <button
            type="submit"
            disabled={pending}
            className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground shadow-sm transition-all hover:bg-accent-hover disabled:opacity-50"
          >
            {pending ? "Connecting…" : "Connect email account"}
          </button>
        </form>
      )}
    </div>
  );
}
