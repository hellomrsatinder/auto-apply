const STEPS = [
  {
    step: "Step 1",
    title: "Tell us where you live",
    body: "Add your country and skills once. We only show jobs you're allowed to take.",
  },
  {
    step: "Step 2",
    title: "Pick jobs that fit",
    body: "See a match score and which countries can apply on every job, plus time zone and salary details whenever the employer gave them.",
  },
  {
    step: "Step 3",
    title: "Apply and track",
    body: "Send a tailored application in minutes, then follow every reply in one place.",
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="mx-auto max-w-5xl scroll-mt-20 px-4 py-16 sm:px-6">
      <p className="text-xs font-bold tracking-wide text-accent uppercase">How it works</p>
      <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
        From search to offer in three steps
      </h2>
      <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-3 sm:gap-6">
        {STEPS.map((s, i) => (
          <div key={s.step} className={`border-t-2 pt-5 ${i === 0 ? "border-accent" : "border-border"}`}>
            <p className="text-xs font-bold tracking-wide text-accent uppercase">{s.step}</p>
            <h3 className="mt-2 text-lg font-bold text-foreground">{s.title}</h3>
            <p className="mt-2 text-sm text-muted">{s.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
