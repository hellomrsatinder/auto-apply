import Link from "next/link";
import LegalSidebar from "@/components/LegalSidebar";

export const metadata = { title: "Accessibility statement" };

const TOC = ["1. Our commitment", "2. What we do", "3. Known issues", "4. Report a problem", "5. Formal complaints"];

export default function AccessibilityPage() {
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
            <span className="text-foreground/70">Accessibility</span>
          </nav>
          <h1 className="text-3xl font-extrabold tracking-tight">Accessibility statement</h1>
          <p className="mt-2 max-w-xl text-sm text-foreground/60">
            How we make Remotely Jobs usable for everyone, and how to tell us when something gets
            in your way.
          </p>
          <p className="mt-3 text-xs text-foreground/40">Last updated: December 11, 2026</p>
        </div>
      </div>

      <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 px-4 py-10 sm:px-6 lg:grid-cols-[220px_1fr]">
        <LegalSidebar current="Accessibility" toc={TOC} />

        <div className="prose prose-sm max-w-none rounded-2xl border border-black/[0.06] bg-white p-6 shadow-sm sm:p-8">
          <h2 id="s1">Our commitment</h2>
          <p>
            We want everyone to be able to find and apply for remote work, including people who
            use screen readers, keyboard navigation, magnification, or voice control. We aim to
            meet the Web Content Accessibility Guidelines (WCAG) 2.1 at level AA. We haven&apos;t
            run a full audit against that standard yet, so we can&apos;t claim a conformance level
            today — this is a direction we&apos;re building toward, not a certified result.
          </p>

          <h2 id="s2">What we do</h2>
          <ul>
            <li>We use semantic HTML and visible focus states as we build new pages.</li>
            <li>Form fields are labelled, with inline error messages and no time limits.</li>
            <li>Interactive elements are reachable and operable from a keyboard.</li>
            <li>Images used for real content carry text alternatives where we&apos;ve added them.</li>
          </ul>
          <p className="text-xs text-foreground/50">
            We don&apos;t yet run formal screen-reader testing (NVDA, VoiceOver, TalkBack) before
            releases, and haven&apos;t independently verified color contrast ratios site-wide — both
            are gaps we know about, not things we&apos;re claiming are done.
          </p>

          <h2 id="s3">Known issues</h2>
          <ul>
            <li>
              Job descriptions pulled in from other job boards may have inconsistent heading
              structure, since we don&apos;t control that source HTML.
            </li>
            <li>CV upload and AI-assisted tools shown elsewhere on the site are design previews, not live yet.</li>
          </ul>

          <h2 id="s4">Report a problem</h2>
          <p>
            If something doesn&apos;t work for you, email{" "}
            <a href="mailto:help@remotelyjobs.example">help@remotelyjobs.example</a> or use our{" "}
            <Link href="/contact">contact form</Link>. We don&apos;t have a guaranteed reply time
            yet, but we read every message and can usually help you apply another way in the
            meantime.
          </p>

          <h2 id="s5">Formal complaints</h2>
          <p>
            If you&apos;re not satisfied with our reply, you can contact [YOUR NATIONAL ENFORCEMENT
            BODY]. This statement was last reviewed on December 11, 2026.
          </p>

          <div className="not-prose mt-4 rounded-md border border-amber-600/20 bg-amber-50 px-4 py-3 text-xs text-amber-900">
            Design template. Have a qualified lawyer and an accessibility specialist review this
            page, and run a real audit, before publishing.
          </div>
        </div>
      </div>
    </div>
  );
}
