"use client";

import { useState } from "react";
import BlogInline from "@/components/BlogInline";

type Faq = { category: string; q: string; a: string };

const CATEGORIES = [
  { key: "getting-started", icon: "M10 3l6 3v4c0 4-2.5 6.5-6 7-3.5-.5-6-3-6-7V6l6-3z", title: "Getting started", hint: "Create an account, set your profile" },
  { key: "applying", icon: "M4 4h10l2 2v10H4V4z M14 4v4h4", title: "Applying to jobs", hint: "Quick apply, apply by email, tracking" },
  { key: "cv-ai", icon: "M4 16l9-9 3 3-9 9H4v-3z", title: "CV & AI tools", hint: "CV builder, match score, tailoring" },
  { key: "billing", icon: "M10 3v14M7 6.5c0-1.4 1.3-2.5 3-2.5s3 1.1 3 2.5-1.3 2.5-3 2.5-3 1.1-3 2.5 1.3 2.5 3 2.5 3-1.1 3-2.5", title: "Plans & billing", hint: "Pro, invoices, refunds, cancelling" },
  { key: "safety", icon: "M5 3v14M5 3h8l-1.5 3L13 9H5", title: "Safety & privacy", hint: "Scams, data, cookie choices" },
  { key: "employers", icon: "M4 6h12v10H4zM4 6l6 4 6-4", title: "For employers", hint: "Posting, sponsored, verification" },
];

const FAQS: Faq[] = [
  {
    category: "getting-started",
    q: "How do I create an account?",
    a: "Tap Start free, choose \"I'm looking for a job,\" and enter your email, password, and the country you live in. We use your country to only show you jobs you're actually eligible for.",
  },
  {
    category: "billing",
    q: "Is Remotely Jobs free for job seekers?",
    a: "Yes. Searching, saving jobs, and applying are always free on every plan, and employers can never charge you to apply. Paid plans ([see pricing](/pricing)) add more auto-applied applications per month and built-in AI tools, but nothing about applying itself is ever paywalled.",
  },
  {
    category: "applying",
    q: "Does Quick apply send my application without asking me?",
    a: "For jobs marked Quick apply, yes — clicking it submits your application right away, it isn't a draft you confirm later. For jobs that send you to the employer's own site or email instead, Quick apply just opens that page; nothing is submitted until you apply there yourself, and \"Mark as applied\" only logs that you did, for your own tracking.",
  },
  {
    category: "applying",
    q: "How does applying by email work?",
    a: "It depends on the job — sometimes it's a direct mailto link, sometimes it's the original job listing page showing the employer's contact details. Either way we don't send anything on your behalf. Apply there, then come back and tap \"Mark as applied\" so it shows up on your dashboard.",
  },
  {
    category: "billing",
    q: "Is there a paid Pro plan I can cancel?",
    a: "Yes — Basic, Pro, and Premium are real, billed monthly through Stripe. Open Settings and use Manage billing to cancel, change plan, or update your card; your plan stays active until the end of the period you already paid for. Applying to jobs stays free on every plan either way.",
  },
  {
    category: "cv-ai",
    q: "How is my match score worked out?",
    a: "It's a real calculation: we compare the skills on your profile against the skills tagged on the job and show you the overlap as a percentage. It only gets more accurate the more skills you add to your profile.",
  },
  {
    category: "safety",
    q: "How do I delete my account and data?",
    a: "Email info@remotejobfeed.com and we'll delete your account and data. Deleting it yourself from your dashboard isn't built yet.",
  },
  {
    category: "safety",
    q: "I think a job is a scam. What should I do?",
    a: "Stop all contact and don't send money or documents. Use [Report a scam](mailto:info@remotejobfeed.com?subject=Reporting%20a%20job) so we can review the listing, and read our [full guide on spotting fake job offers](/blog/how-to-spot-a-fake-remote-job-offer) for the warning signs.",
  },
  {
    category: "employers",
    q: "Can I post a job as an employer?",
    a: "Employer sign-up isn't self-serve yet. Choose \"I'm hiring\" on the [sign-up page](/signup?as=hiring) and email us — we'll get your account set up to post roles.",
  },
  {
    category: "employers",
    q: "Can I get my company verified?",
    a: "Company verification isn't self-serve yet either. Verified badges exist in the product, but today every company is unverified — email us if you'd like to be considered.",
  },
];

export default function HelpCenterContent() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const filtered = FAQS.filter((f) => {
    if (category && f.category !== category) return false;
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return f.q.toLowerCase().includes(q) || f.a.toLowerCase().includes(q);
  });

  return (
    <div>
      <form
        onSubmit={(e) => e.preventDefault()}
        className="mt-6 flex max-w-lg gap-2"
      >
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder='Search, e.g. "match score" or "apply by email"'
          className="flex-1 rounded-md border border-black/10 bg-white px-3 py-2 text-sm focus:border-accent focus:outline-none"
        />
        <button
          type="submit"
          className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground transition-colors hover:bg-accent-hover"
        >
          Search
        </button>
      </form>

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {CATEGORIES.map((c) => (
          <button
            key={c.key}
            type="button"
            onClick={() => {
              setCategory(category === c.key ? null : c.key);
              setOpenIndex(0);
            }}
            className={`animate-fade-in-up rounded-xl border p-4 text-left shadow-sm transition-colors ${
              category === c.key ? "border-accent bg-accent-soft" : "border-black/[0.06] bg-white hover:border-accent/30"
            }`}
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent-soft text-accent">
              <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d={c.icon} />
              </svg>
            </span>
            <p className="mt-3 font-semibold">{c.title}</p>
            <p className="mt-1 text-sm text-foreground/60">{c.hint}</p>
          </button>
        ))}
      </div>

      <div className="mt-8 rounded-2xl border border-black/[0.06] bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold tracking-tight">
          {category ? CATEGORIES.find((c) => c.key === category)?.title : "Popular questions"}
        </h2>
        {filtered.length === 0 && (
          <p className="mt-3 text-sm text-foreground/60">
            No answers match that search.{" "}
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setCategory(null);
              }}
              className="font-medium text-accent hover:underline"
            >
              Clear filters
            </button>
            , or email info@remotejobfeed.com.
          </p>
        )}
        <div className="mt-2 flex flex-col">
          {filtered.map((f, i) => (
            <div key={f.q} className="border-b border-black/[0.06] py-3 last:border-0">
              <button
                type="button"
                onClick={() => setOpenIndex(openIndex === i ? null : i)}
                className="flex w-full items-center justify-between gap-3 text-left font-semibold"
              >
                {f.q}
                <span className="shrink-0 text-accent">{openIndex === i ? "–" : "+"}</span>
              </button>
              {openIndex === i && (
                <p className="mt-2 text-sm text-foreground/60">
                  <BlogInline text={f.a} />
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
