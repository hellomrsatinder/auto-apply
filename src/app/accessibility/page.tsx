export const metadata = { title: "Accessibility" };

export default function AccessibilityPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10 prose prose-sm sm:px-6">
      <h1>Accessibility</h1>
      <p>
        We want this site to work for everyone. We use semantic HTML, label form fields, and aim
        for readable color contrast and visible focus states as we build. We haven&apos;t run a
        full accessibility audit against WCAG yet, so we can&apos;t claim a specific conformance
        level.
      </p>
      <p>
        If something is hard to use with a screen reader, keyboard only, or any other assistive
        technology, tell us at{" "}
        <a href="mailto:help@remotelyjobs.example">help@remotelyjobs.example</a> — it helps us fix
        it.
      </p>
    </div>
  );
}
