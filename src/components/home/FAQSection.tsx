const FAQS: { q: string; a: string }[] = [
  {
    q: "Is Remote Job Feed free for job seekers?",
    a: "Yes. Browsing listings, filtering, and applying are all free — no account needed to look around, a free account to apply and track applications.",
  },
  {
    q: "Where do the jobs come from?",
    a: "We currently pull listings from We Work Remotely's public feed and tag each one by category and skill. We're adding more sources over time.",
  },
  {
    q: "How does one-click apply work?",
    a: "When a job supports it, clicking \"Apply with one click\" records your application directly. For jobs that don't, you'll apply on the employer's site or by email, then mark it applied so it still shows up on your dashboard.",
  },
  {
    q: "Are these jobs actually remote?",
    a: "Every listing is tagged remote, hybrid, or onsite up front, and only active roles are shown — nothing expired or pulled by the employer.",
  },
  {
    q: "I want to post a job as an employer — how?",
    a: "Sign up and reach out through the site — self-serve posting is on the way, and we'll get your role listed in the meantime.",
  },
  {
    q: "Does it apply to jobs automatically?",
    a: "For Quick apply jobs, clicking the button submits right away — you still press it on each job, nothing goes out on its own. Auto-apply is different: when a job matches your profile closely, we draft a tailored application and put it in your Auto-apply queue, but nothing is sent until you review and approve that specific draft.",
  },
  {
    q: "Can it help me during a live interview?",
    a: "No — the Interview Coach is a practice tool: you answer a practice question and get AI feedback afterward. It isn't built to assist during a real interview, live or otherwise.",
  },
  {
    q: "Will the AI make things up on my CV?",
    a: "CV tailoring shows you every suggested edit before it's used anywhere — nothing is sent to an employer without your approval. If a suggestion looks wrong or invented, reject it; it won't go out.",
  },
  {
    q: "What happens to my data?",
    a: "Your account data is stored in our database and only visible to you and site staff. See our privacy policy for the full details.",
  },
  {
    q: "How do I cancel?",
    a: "Open Settings and use Manage billing — it opens Stripe's billing page, where you can cancel, change plan, or update your card. Your plan stays active until the end of the period you already paid for.",
  },
  {
    q: "How are jobs ranked?",
    a: "Newest first. Sponsored listings get a visually distinct dark card so you can tell them apart, but they aren't reordered ahead of other results.",
  },
  {
    q: "Is this site accessible?",
    a: "We're working toward it — the site uses semantic HTML, keyboard-operable controls and visible focus states, but we haven't run a full WCAG audit yet. Email us if something doesn't work with a screen reader or keyboard.",
  },
];

export default function FAQSection() {
  return (
    <section id="faq" className="mx-auto max-w-5xl scroll-mt-20 px-4 py-16 sm:px-6">
      <h2 className="text-center text-2xl font-semibold tracking-tight sm:text-3xl">
        Questions, answered
      </h2>
      <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:items-start">
        {FAQS.map((f) => (
          <details
            key={f.q}
            className="group rounded-2xl border border-black/[0.06] bg-white px-5 py-4 open:shadow-sm"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-foreground marker:content-none">
              {f.q}
              <span className="shrink-0 text-foreground/40 transition-transform group-open:rotate-45">
                +
              </span>
            </summary>
            <p className="mt-2.5 text-sm text-foreground/60">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
