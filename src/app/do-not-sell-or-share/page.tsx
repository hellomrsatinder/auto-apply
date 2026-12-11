import Link from "next/link";
import LegalSidebar from "@/components/LegalSidebar";
import DoNotSellPanel from "@/components/DoNotSellPanel";

export const metadata = { title: "Do not sell or share my personal information" };

const TOC = ["1. Your choice", "2. Apply it to your account too", "3. Other privacy rights"];

export default function DoNotSellOrSharePage() {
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
            <span className="text-foreground/70">Your privacy choices</span>
          </nav>
          <h1 className="text-3xl font-extrabold tracking-tight">Do not sell or share my personal information</h1>
          <p className="mt-2 max-w-xl text-sm text-foreground/60">
            Opt out of personalised advertising in one click. We honour browser signals like
            Global Privacy Control automatically.
          </p>
          <p className="mt-3 text-xs text-foreground/40">Last updated: December 11, 2026</p>
        </div>
      </div>

      <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 px-4 py-10 sm:px-6 lg:grid-cols-[220px_1fr]">
        <LegalSidebar current="Do not sell or share my info" toc={TOC} />

        <div className="rounded-2xl border border-black/[0.06] bg-white p-6 shadow-sm sm:p-8">
          <div id="s1">
            <DoNotSellPanel />
          </div>

          <div className="prose prose-sm mt-8 max-w-none">
            <h2 id="s3">Other privacy rights</h2>
            <p>
              You can also ask to see, correct, or delete your data. Self-serve tools for this
              aren&apos;t built yet — email{" "}
              <a href="mailto:help@remotelyjobs.example">help@remotelyjobs.example</a>. Read the
              full <Link href="/privacy">Privacy policy</Link>.
            </p>

            <div className="not-prose mt-4 rounded-md border border-amber-600/20 bg-amber-50 px-4 py-3 text-xs text-amber-900">
              Design template. Have a qualified lawyer review and complete this page for the
              states and countries you operate in before publishing.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
