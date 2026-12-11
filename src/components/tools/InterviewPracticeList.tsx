const QUESTIONS = [
  {
    q: "Why do you want to work remotely?",
    tip: "Give a real reason tied to how you work best, not just the commute. Mention a specific routine or setup if you have one.",
  },
  {
    q: "How do you stay productive without someone checking in on you?",
    tip: "Describe a concrete habit (a daily plan, time-blocking, a task tracker) rather than saying \"I'm self-motivated.\"",
  },
  {
    q: "Tell me about a time you had to explain something complex in writing instead of a call.",
    tip: "Remote teams run on async writing. A specific example (a doc, a Slack message, a report) lands better than a general claim.",
  },
  {
    q: "How do you handle working across time zones with a team?",
    tip: "Mention how you've handled overlap windows and handoffs before — or say how you'd plan to, if this is new to you.",
  },
  {
    q: "What tools have you used for remote collaboration?",
    tip: "Name the actual tools (video calls, docs, project boards, chat) and how you used them, not just that you've \"used Slack.\"",
  },
  {
    q: "How do you handle feeling disconnected from the rest of the team?",
    tip: "Employers ask this because it's a real risk of remote work. An honest, specific answer beats pretending it's never an issue.",
  },
];

export default function InterviewPracticeList() {
  return (
    <div className="flex flex-col gap-2">
      {QUESTIONS.map((item) => (
        <details key={item.q} className="group rounded-lg border border-black/[0.06] p-4">
          <summary className="cursor-pointer list-none font-medium">
            <span className="mr-2 inline-block text-foreground/30 transition-transform group-open:rotate-90">
              ›
            </span>
            {item.q}
          </summary>
          <p className="mt-2 pl-5 text-sm text-foreground/60">{item.tip}</p>
        </details>
      ))}
      <p className="mt-1 text-xs text-foreground/40">
        No scoring or AI feedback yet — just questions and tips to prepare with.
      </p>
    </div>
  );
}
