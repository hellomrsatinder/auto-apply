import type { Metadata } from "next";
import Link from "next/link";
import AdSlot from "@/components/AdSlot";
import SalaryConverterTool from "@/components/tools/SalaryConverterTool";
import TimezoneOverlapTool from "@/components/tools/TimezoneOverlapTool";
import ScamCheckerTool from "@/components/tools/ScamCheckerTool";
import InterviewPracticeList from "@/components/tools/InterviewPracticeList";

export const metadata: Metadata = {
  title: "Free tools for remote job seekers",
  description: "Simple tools to check your CV, plan for time zones and compare pay.",
};

function ToolIcon({ path }: { path: string }) {
  return (
    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent-soft text-accent">
      <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d={path} />
      </svg>
    </span>
  );
}

const CARDS = [
  {
    id: "cv-score",
    icon: "M4 10l4 4 8-8",
    title: "CV score checker",
    description: "See how well your CV matches any job description.",
    preview: true,
  },
  {
    id: "cover-letter",
    icon: "M4 16l9-9 3 3-9 9H4v-3z",
    title: "Cover letter writer",
    description: "A first draft tailored to the job, ready to edit.",
    preview: true,
  },
  {
    id: "timezone",
    icon: "M10 5v5l3 3M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0z",
    title: "Time zone overlap",
    description: "Find the working hours you share with a team.",
    preview: false,
  },
  {
    id: "salary",
    icon: "M10 3v14M7 6.5c0-1.4 1.3-2.5 3-2.5s3 1.1 3 2.5-1.3 2.5-3 2.5-3 1.1-3 2.5 1.3 2.5 3 2.5 3-1.1 3-2.5",
    title: "Salary converter",
    description: "Turn yearly pay into monthly and hourly.",
    preview: false,
  },
  {
    id: "scam-checker",
    icon: "M5 3v14M5 3h8l-1.5 3L13 9H5",
    title: "Job scam checker",
    description: "Paste a job message and we'll flag warning signs.",
    preview: false,
  },
  {
    id: "interview",
    icon: "M7 8a3 3 0 1 1 4 2.8c-.6.3-1 .9-1 1.6v.1M10 15h.01",
    title: "Interview practice",
    description: "Common remote-interview questions, with tips.",
    preview: false,
  },
];

export default function FreeToolsPage() {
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
            <span className="text-foreground/70">Free tools</span>
          </nav>
          <h1 className="text-3xl font-extrabold tracking-tight">Free tools for remote job seekers</h1>
          <p className="mt-2 max-w-xl text-sm text-foreground/60">
            Simple tools to check your CV, plan for time zones and compare pay. No sign-up needed for
            the ones that are live.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CARDS.map((c) => (
            <div key={c.id} className="animate-fade-in-up rounded-xl border border-black/[0.06] bg-white p-4 shadow-sm">
              <ToolIcon path={c.icon} />
              <p className="mt-3 font-semibold">{c.title}</p>
              <p className="mt-1 text-sm text-foreground/60">{c.description}</p>
              {c.preview ? (
                <span className="mt-3 inline-block rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-bold text-accent uppercase">
                  Preview
                </span>
              ) : (
                <a href={`#${c.id}`} className="mt-3 block text-sm font-semibold text-accent hover:underline">
                  Open tool →
                </a>
              )}
            </div>
          ))}
        </div>

        <div id="salary" className="mt-8 scroll-mt-20 rounded-2xl border border-black/[0.06] bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold tracking-tight">Salary converter</h2>
          <p className="mt-1 text-sm text-foreground/60">
            Choose a yearly salary (USD) to see what it works out to.
          </p>
          <div className="mt-4">
            <SalaryConverterTool />
          </div>
        </div>

        <div id="timezone" className="mt-6 scroll-mt-20 rounded-2xl border border-black/[0.06] bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold tracking-tight">Time zone overlap</h2>
          <div className="mt-4">
            <TimezoneOverlapTool />
          </div>
        </div>

        <div className="mt-8">
          <AdSlot slot="free-tools-mid" />
        </div>

        <div id="scam-checker" className="mt-6 scroll-mt-20 rounded-2xl border border-black/[0.06] bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold tracking-tight">Job scam checker</h2>
          <p className="mt-1 text-sm text-foreground/60">
            Paste a job message, offer email, or chat log below.
          </p>
          <div className="mt-4">
            <ScamCheckerTool />
          </div>
        </div>

        <div id="interview" className="mt-6 scroll-mt-20 rounded-2xl border border-black/[0.06] bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold tracking-tight">Interview practice</h2>
          <p className="mt-1 text-sm text-foreground/60">Tap a question to see what a strong answer covers.</p>
          <div className="mt-4">
            <InterviewPracticeList />
          </div>
        </div>

        <div id="cv-score" className="mt-6 scroll-mt-20 rounded-2xl border border-black/[0.06] bg-white p-6 shadow-sm">
          <span className="inline-block rounded-full bg-accent-soft px-3 py-1 text-xs font-bold text-accent uppercase">
            Preview — not live yet
          </span>
          <h2 className="mt-3 text-lg font-bold tracking-tight">CV score checker</h2>
          <p className="mt-2 text-sm text-foreground/60">
            The idea: paste a job description and see how well your saved CV matches it, with suggested
            tweaks. You can see a working mockup of this per-job — open any job and click &quot;Generate my
            CV for this job.&quot;
          </p>
          <Link href="/jobs" className="mt-3 inline-block text-sm font-semibold text-accent hover:underline">
            Browse jobs →
          </Link>
        </div>

        <div id="cover-letter" className="mt-6 scroll-mt-20 rounded-2xl border border-black/[0.06] bg-white p-6 shadow-sm">
          <span className="inline-block rounded-full bg-accent-soft px-3 py-1 text-xs font-bold text-accent uppercase">
            Preview — not live yet
          </span>
          <h2 className="mt-3 text-lg font-bold tracking-tight">Cover letter writer</h2>
          <p className="mt-2 text-sm text-foreground/60">
            The idea: a first-draft cover letter generated from your CV and the job description, ready
            for you to edit — never sent without you reviewing it. This isn&apos;t built yet.
          </p>
        </div>

        <div className="mt-8">
          <AdSlot slot="free-tools-bottom" />
        </div>
      </div>
    </div>
  );
}
