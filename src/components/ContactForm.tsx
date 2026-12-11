"use client";

import { useState } from "react";

const TOPICS = ["Account & sign-in", "A job listing", "Report a scam", "Employer question", "Something else"];

export default function ContactForm() {
  const [topic, setTopic] = useState(TOPICS[0]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
  const mailtoHref = `mailto:help@remotelyjobs.example?subject=${encodeURIComponent(`Contact form: ${topic}`)}&body=${body}`;

  return (
    <div>
      <p className="text-xs font-medium text-foreground/50">What&apos;s it about?</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {TOPICS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTopic(t)}
            className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
              topic === t ? "bg-accent text-white" : "border border-black/10 text-foreground/70 hover:bg-black/[0.03]"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-foreground/50">Your name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm focus:border-accent focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-foreground/50">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm focus:border-accent focus:outline-none"
          />
        </div>
      </div>

      <div className="mt-3">
        <label className="mb-1 block text-xs font-medium text-foreground/50">Message</label>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={5}
          placeholder="Tell us what happened. Include job links if it's about a listing."
          className="w-full rounded-md border border-black/10 bg-white px-3 py-2 text-sm focus:border-accent focus:outline-none"
        />
      </div>

      <p className="mt-2 text-xs text-foreground/40">
        This opens your email app with your message filled in — nothing is sent from this page
        directly. We use your details only to reply. See our{" "}
        <a href="/privacy" className="text-accent hover:underline">
          Privacy policy
        </a>
        .
      </p>

      <a
        href={mailtoHref}
        className="mt-3 inline-block rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground transition-colors hover:bg-accent-hover"
      >
        Send message
      </a>
    </div>
  );
}
