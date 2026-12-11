import type { Metadata } from "next";
import Link from "next/link";
import HelpCenterContent from "@/components/HelpCenterContent";

export const metadata: Metadata = {
  title: "Help center",
  description: "Answers for job seekers and employers.",
};

export default function HelpCenterPage() {
  return (
    <div>
      <div className="border-b border-black/[0.06] bg-white px-4 py-10 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <nav className="mb-4 flex items-center gap-1.5 text-xs text-foreground/50">
            <Link href="/" className="hover:text-accent">
              Home
            </Link>
            <span>›</span>
            <span>Resources</span>
            <span>›</span>
            <span className="text-foreground/70">Help center</span>
          </nav>
          <h1 className="text-3xl font-extrabold tracking-tight">How can we help?</h1>
          <p className="mt-2 max-w-xl text-sm text-foreground/60">Answers for job seekers and employers.</p>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <HelpCenterContent />

        <div className="mt-6 flex flex-col gap-4 rounded-2xl bg-accent p-6 text-white sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold">Still need help?</h2>
            <p className="mt-1 text-sm text-white/70">Email us — we don&apos;t promise a reply time yet, but we do read every message.</p>
          </div>
          <a
            href="mailto:help@remotelyjobs.example"
            className="inline-block shrink-0 rounded-full bg-white px-5 py-2.5 text-center text-sm font-semibold text-accent"
          >
            Contact us
          </a>
        </div>
      </div>
    </div>
  );
}
