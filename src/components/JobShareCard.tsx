"use client";

import { useEffect, useState } from "react";

const NETWORKS: { label: string; bg: string; href: (url: string, title: string) => string }[] = [
  {
    label: "LinkedIn",
    bg: "bg-[#0A66C2]",
    href: (url) => `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
  },
  {
    label: "WhatsApp",
    bg: "bg-[#25D366]",
    href: (url, title) => `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`,
  },
  {
    label: "X",
    bg: "bg-black",
    href: (url, title) => `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`,
  },
  {
    label: "Facebook",
    bg: "bg-[#1877F2]",
    href: (url) => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
  },
  {
    label: "Telegram",
    bg: "bg-[#26A5E4]",
    href: (url, title) => `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`,
  },
  {
    label: "Email",
    bg: "bg-foreground",
    href: (url, title) => `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(url)}`,
  },
];

export default function JobShareCard({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);
  const [url, setUrl] = useState("");

  useEffect(() => {
    setUrl(window.location.href);
  }, []);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard unavailable - the visible URL text is the fallback
    }
  }

  return (
    <div className="animate-fade-in-up rounded-2xl border border-black/[0.06] bg-white p-5 shadow-sm">
      <h2 className="text-sm font-semibold">Share this job</h2>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {NETWORKS.map((n) => (
          <a
            key={n.label}
            href={n.href(url, title)}
            target="_blank"
            rel="noopener noreferrer"
            className={`rounded-lg px-2 py-2 text-center text-xs font-medium text-white ${n.bg}`}
          >
            {n.label}
          </a>
        ))}
      </div>
      <div className="mt-3 flex items-center gap-2">
        <input
          readOnly
          value={url}
          className="min-w-0 flex-1 truncate rounded-full border border-black/10 bg-background px-3 py-1.5 text-xs text-foreground/60"
        />
        <button
          type="button"
          onClick={copyLink}
          className="shrink-0 rounded-full bg-accent px-3 py-1.5 text-xs font-semibold text-white"
        >
          {copied ? "Copied!" : "Copy link"}
        </button>
      </div>
    </div>
  );
}
