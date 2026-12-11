"use client";

import { useState } from "react";

export default function ReportJobForm() {
  const [details, setDetails] = useState("");
  const [email, setEmail] = useState("");

  const body = encodeURIComponent(`${details}${email ? `\n\nMy email (optional): ${email}` : ""}`);
  const mailtoHref = `mailto:help@remotelyjobs.example?subject=${encodeURIComponent("Reporting a job")}&body=${body}`;

  return (
    <div>
      <label className="mb-1 block text-xs font-medium text-foreground/50">What happened?</label>
      <textarea
        value={details}
        onChange={(e) => setDetails(e.target.value)}
        rows={4}
        placeholder="Tell us what happened. Include the job link if you can."
        className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm focus:border-accent focus:outline-none"
      />
      <label className="mt-3 mb-1 block text-xs font-medium text-foreground/50">
        Your email (optional, so we can update you)
      </label>
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm focus:border-accent focus:outline-none"
      />
      <a
        href={mailtoHref}
        className="mt-3 inline-block rounded-full bg-danger-bg px-5 py-2.5 text-sm font-semibold text-danger-foreground transition-colors hover:opacity-90"
      >
        Send report
      </a>
    </div>
  );
}
