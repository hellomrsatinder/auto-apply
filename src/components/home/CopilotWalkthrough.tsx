import { avatarColor, initials } from "@/lib/avatar";

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-block rounded-full bg-accent-soft px-3 py-1 text-xs font-bold tracking-wide text-accent uppercase">
      {children}
    </span>
  );
}

function MatchIllustration() {
  const bars = [
    { label: "Skills", value: 94 },
    { label: "Experience", value: 88 },
    { label: "Job title", value: 97 },
  ];
  return (
    <div className="animate-fade-in-up rounded-2xl border border-black/[0.06] bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white ${avatarColor("Orbitpay")}`}
          >
            {initials("Orbitpay")}
          </span>
          <div>
            <p className="font-medium text-foreground">Senior Frontend Engineer</p>
            <p className="text-xs text-foreground/50">Orbitpay · $120k – $150k · Worldwide</p>
          </div>
        </div>
        <span className="text-xl font-extrabold text-success-foreground">96%</span>
      </div>
      <div className="mt-4 flex flex-col gap-2">
        {bars.map((b) => (
          <div key={b.label} className="flex items-center gap-3 text-xs">
            <span className="w-20 shrink-0 text-foreground/50">{b.label}</span>
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-background">
              <div className="h-full rounded-full bg-accent" style={{ width: `${b.value}%` }} />
            </div>
            <span className="w-8 shrink-0 text-right font-medium text-foreground/70">{b.value}%</span>
          </div>
        ))}
      </div>
      <p className="mt-4 rounded-xl bg-success-bg px-3 py-2 text-xs font-medium text-success-foreground">
        ✓ Open to people in Portugal · checked by our team
      </p>
    </div>
  );
}

function TailorIllustration() {
  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <div className="animate-fade-in-up flex-1 rounded-2xl border border-black/[0.06] bg-white p-4 shadow-sm">
        <p className="text-xs font-semibold text-foreground/40">Before</p>
        <p className="mt-1.5 rounded-lg bg-danger-bg px-3 py-2 text-xs text-danger-foreground">
          Responsible for building the website and helping the team with design.
        </p>
        <p className="mt-3 text-xs font-semibold text-foreground/40">Suggested</p>
        <p className="mt-1.5 rounded-lg bg-success-bg px-3 py-2 text-xs text-success-foreground">
          Rebuilt the checkout in React, cutting load time by 38% and lifting conversions 11%.
        </p>
      </div>
      <div className="animate-fade-in-up flex-1 rounded-2xl border border-black/[0.06] bg-white p-4 shadow-sm">
        <p className="text-xs font-semibold text-foreground">Tailored for Orbitpay</p>
        <p className="mt-2 text-xs text-foreground/50">Keyword coverage</p>
        <div className="mt-1 flex items-center gap-2">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-background">
            <div className="h-full w-[93%] rounded-full bg-success-foreground" />
          </div>
          <span className="shrink-0 text-xs font-medium text-success-foreground">71% → 93%</span>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {["TypeScript", "Design systems", "A/B tests"].map((t) => (
            <span key={t} className="rounded-full bg-accent-soft px-2 py-0.5 text-xs text-accent">
              {t}
            </span>
          ))}
        </div>
        <p className="mt-3 text-xs font-medium text-accent">+ Cover letter draft ready</p>
      </div>
    </div>
  );
}

function ApplyQueueIllustration() {
  const rows = [
    { name: "Senior Frontend Engineer", sub: "Orbitpay · CV + cover letter tailored", status: "Approved" },
    { name: "Product Designer", sub: "Fernway · 3 questions answered", status: "Approved" },
    { name: "Design Systems Engineer", sub: "Quillstack · CV tailored", status: "Approved" },
    { name: "Data Analyst", sub: "Kelpie Analytics · needs your review", status: "Review" },
  ];
  return (
    <div className="animate-fade-in-up rounded-2xl border border-black/[0.06] bg-white p-4 shadow-sm">
      <div className="flex flex-col gap-2.5">
        {rows.map((r) => (
          <div key={r.name} className="flex items-center gap-3">
            <span
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white ${avatarColor(r.sub)}`}
            >
              {initials(r.sub.split(" · ")[0])}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-foreground">{r.name}</p>
              <p className="truncate text-xs text-foreground/50">{r.sub}</p>
            </div>
            <span
              className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${
                r.status === "Approved"
                  ? "bg-success-bg text-success-foreground"
                  : "bg-warning-bg text-warning-foreground"
              }`}
            >
              {r.status}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-4 flex gap-2">
        <button
          type="button"
          className="flex-1 rounded-full border border-black/10 px-3 py-2 text-xs font-semibold text-foreground"
        >
          Review all
        </button>
        <button
          type="button"
          className="flex-1 rounded-full bg-accent px-3 py-2 text-xs font-semibold text-white"
        >
          Send 3 approved
        </button>
      </div>
    </div>
  );
}

function InterviewCoachIllustration() {
  return (
    <div className="animate-fade-in-up rounded-2xl bg-sidebar p-5 text-white shadow-sm">
      <div className="flex items-center justify-between text-xs text-sidebar-foreground">
        <span>Practice session · Frontend Engineer</span>
        <span className="rounded-full bg-white/10 px-2 py-0.5">Question 3 of 8</span>
      </div>
      <p className="mt-3 text-sm font-medium text-white">
        &ldquo;Tell me about a time you disagreed with a product decision.&rdquo;
      </p>
      <div className="mt-4 flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2 text-xs text-white/70">
        <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-accent" />
        Recording your answer · 1:42
      </div>
      <div className="mt-4 grid grid-cols-4 gap-2 text-center">
        {[
          { label: "Structure", value: "8.4" },
          { label: "Clarity", value: "7.9" },
          { label: "Words / min", value: "142" },
          { label: "Filler words", value: "1" },
        ].map((m) => (
          <div key={m.label}>
            <p className="text-sm font-bold text-white">{m.value}</p>
            <p className="text-[10px] text-sidebar-foreground">{m.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

const STEPS: {
  n: string;
  eyebrow: string;
  title: string;
  body: string;
  cta: string;
  slug: string;
  illustration: React.ReactNode;
}[] = [
  {
    n: "1",
    slug: "match",
    eyebrow: "Match",
    title: "Only jobs you match, and are allowed to take",
    body: "Every job gets a match score against your CV, plus a clear answer on whether it's open to people in your country. Daily matches arrive by email, so you never scroll through roles you can't take.",
    cta: "See jobs I match →",
    illustration: <MatchIllustration />,
  },
  {
    n: "2",
    slug: "fix-tailor",
    eyebrow: "Fix & tailor",
    title: "A stronger CV, tailored to every job",
    body: "Get a CV score with specific fixes, rewrite weak lines with AI, and create a tailored CV and cover letter for each job in seconds. Your facts stay yours: nothing is invented, and you approve every edit.",
    cta: "Check my CV free →",
    illustration: <TailorIllustration />,
  },
  {
    n: "3",
    slug: "apply-queue",
    eyebrow: "Apply queue",
    title: "Swipe to shortlist. Review once. Send with confidence.",
    body: "Swipe right on jobs you like and we prepare each application: tailored CV, cover letter and answers. You review the batch and press send. The browser extension fills in Workday, Greenhouse, Lever and 80+ other forms in one click.",
    cta: "",
    illustration: <ApplyQueueIllustration />,
  },
  {
    n: "4",
    slug: "interview-coach",
    eyebrow: "Interview coach",
    title: "Walk into the interview already warmed up",
    body: "Practise with questions built from the actual job description. Answer out loud and get feedback on structure, clarity and pace, plus a stronger example answer. Practice only: we don't run during real interviews.",
    cta: "Start a free practice →",
    illustration: <InterviewCoachIllustration />,
  },
];

export default function CopilotWalkthrough() {
  return (
    <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
      <div className="text-center">
        <Eyebrow>One copilot · the whole search</Eyebrow>
        <h2 className="mx-auto mt-4 max-w-2xl text-2xl font-extrabold tracking-tight sm:text-3xl">
          Everything between &ldquo;I need a remote job&rdquo; and &ldquo;I start Monday&rdquo;
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm text-foreground/50">
          A preview of what we&apos;re building next — none of this is live yet.
        </p>
      </div>

      <div className="mt-14 flex flex-col gap-16">
        {STEPS.map((step, i) => (
          <div
            key={step.n}
            id={step.slug}
            className="grid scroll-mt-20 grid-cols-1 items-center gap-8 lg:grid-cols-2 lg:gap-16"
          >
            <div className={i % 2 === 1 ? "lg:order-2" : ""}>
              <span className="inline-block rounded-full bg-accent-soft px-2.5 py-1 text-xs font-bold text-accent">
                {step.n} · {step.eyebrow.toUpperCase()}
              </span>
              <h3 className="mt-3 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                {step.title}
              </h3>
              <p className="mt-2.5 text-sm text-foreground/60">{step.body}</p>
              {step.cta && (
                <button
                  type="button"
                  className="mt-3 text-sm font-semibold text-accent hover:underline"
                >
                  {step.cta}
                </button>
              )}
            </div>
            <div className={i % 2 === 1 ? "lg:order-1" : ""}>{step.illustration}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
