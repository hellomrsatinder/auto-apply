import Link from "next/link";
import LegalSidebar from "@/components/LegalSidebar";

export const metadata = { title: "How we rank jobs and make money" };

const TOC = ["1. How sorting works today", "2. Sponsored jobs", "3. How we make money", "4. Where jobs come from"];

const FACTORS = [
  {
    title: "Newest first, by default",
    body: "The default list order is just posted date, newest first. There's no hidden relevance score weighing your profile against the listing yet.",
  },
  {
    title: "Two real alternate sorts",
    body: "You can switch to Newest or Highest salary at the top of any list. That's the whole sort menu today.",
  },
  {
    title: "Region filter, not a ranking boost",
    body: "If you tell us your country, jobs you're not eligible for can be hidden from the list — that changes what you see, not the order of what's left.",
  },
];

export default function HowWeRankJobsPage() {
  return (
    <div>
      <div className="border-b border-black/[0.06] bg-white px-4 py-10 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <nav className="mb-4 flex items-center gap-1.5 text-xs text-foreground/50">
            <Link href="/" className="hover:text-accent">
              Home
            </Link>
            <span>›</span>
            <span>Legal</span>
            <span>›</span>
            <span className="text-foreground/70">How we rank jobs</span>
          </nav>
          <h1 className="text-3xl font-extrabold tracking-tight">How we rank jobs and make money</h1>
          <p className="mt-2 max-w-xl text-sm text-foreground/60">
            What actually decides the order of jobs today, what &quot;Sponsored&quot; means, and
            how this site is paid for.
          </p>
          <p className="mt-3 text-xs text-foreground/40">Last updated: December 11, 2026</p>
        </div>
      </div>

      <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 px-4 py-10 sm:px-6 lg:grid-cols-[220px_1fr]">
        <LegalSidebar current="How we rank jobs" toc={TOC} />

        <div className="flex flex-col gap-6">
          <div id="s1" className="rounded-2xl border border-black/[0.06] bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold tracking-tight">How sorting works today</h2>
            <p className="mt-1 text-sm text-foreground/60">
              We&apos;d rather tell you the plain truth than describe a &quot;smart match&quot;
              algorithm that doesn&apos;t exist yet.
            </p>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {FACTORS.map((f) => (
                <div key={f.title} className="rounded-xl border border-black/[0.06] p-4">
                  <p className="font-semibold">{f.title}</p>
                  <p className="mt-1 text-sm text-foreground/60">{f.body}</p>
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs text-foreground/50">
              A real match score against your CV, and saved searches that shape what you see, are
              both design previews elsewhere on the site today — not live here yet.
            </p>
          </div>

          <div id="s2" className="rounded-2xl border border-black/[0.06] bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold tracking-tight">Sponsored jobs</h2>
            <p className="mt-2 text-sm text-foreground/60">
              A small number of jobs carry a &quot;Sponsored&quot; label and a highlighted card.
              Today that&apos;s something we set directly, not a self-serve paid placement an
              employer can buy — every sponsored job still has to be a real, checked listing like
              any other.
            </p>
            <div className="mt-3 flex items-start gap-3 rounded-xl border border-black/[0.06] p-4">
              <span className="shrink-0 rounded-full bg-warning-bg px-2.5 py-1 text-xs font-semibold text-warning-foreground">
                Sponsored
              </span>
              <p className="text-sm text-foreground/60">
                This is how a sponsored listing looks — same checks as every other job, just
                visually highlighted.
              </p>
            </div>
          </div>

          <div id="s3" className="rounded-2xl border border-black/[0.06] bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold tracking-tight">How we make money</h2>
            <div className="mt-3 flex flex-col divide-y divide-black/[0.04]">
              <div className="py-3">
                <p className="font-semibold">Ads on free pages</p>
                <p className="mt-1 text-sm text-foreground/60">
                  Shown only after you accept cookies, and never inside your account, application
                  forms, or messages. This is how the site is actually paid for today.
                </p>
              </div>
              <div className="py-3">
                <p className="font-semibold">A paid plan for job seekers</p>
                <p className="mt-1 text-sm text-foreground/60">
                  We&apos;re planning a Pro tier — see the{" "}
                  <Link href="/pricing" className="text-accent hover:underline">
                    pricing preview
                  </Link>
                  . Nothing is purchasable yet, and applying to jobs stays free either way.
                </p>
              </div>
              <div className="py-3">
                <p className="font-semibold">Employer job posts</p>
                <p className="mt-1 text-sm text-foreground/60">
                  Posting isn&apos;t self-serve yet — employers reach us by email. We don&apos;t
                  charge candidates to apply, ever.
                </p>
              </div>
            </div>
          </div>

          <div id="s4" className="rounded-2xl border border-black/[0.06] bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold tracking-tight">Where jobs come from</h2>
            <ul className="mt-3 flex flex-col gap-2 text-sm text-foreground/70">
              <li>• Public remote-job feeds we pull from regularly, like We Work Remotely.</li>
              <li>• Jobs added directly by our team or an employer we&apos;ve onboarded by hand.</li>
              <li>
                • Where we know it, each job links back to its original source so you can double-check it.
              </li>
            </ul>
            <p className="mt-3 text-xs text-foreground/50">
              We don&apos;t have a company review/ratings feature yet, so we&apos;re not describing
              one here.
            </p>
          </div>

          <div className="rounded-md border border-amber-600/20 bg-amber-50 px-4 py-3 text-xs text-amber-900">
            Design template. Have a qualified lawyer review and complete this page for the
            countries you operate in before publishing.
          </div>
        </div>
      </div>
    </div>
  );
}
