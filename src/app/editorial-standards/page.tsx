export const metadata = { title: "Editorial standards" };

export default function EditorialStandardsPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10 prose prose-sm sm:px-6">
      <h1>Editorial standards</h1>
      <p>
        Career guides on this site are written by our team to help with real remote-job
        questions — scams, pay, visas, tools, that kind of thing.
      </p>
      <h2>What we do</h2>
      <ul>
        <li>Guides go through a review step before they&apos;re published.</li>
        <li>We link to primary sources (like government agencies) where a claim needs one.</li>
        <li>We date every guide and update it instead of leaving it to go stale.</li>
      </ul>
      <h2>What we don&apos;t do</h2>
      <ul>
        <li>We don&apos;t publish sponsored content without labeling it as such.</li>
        <li>We don&apos;t cite internal statistics we can&apos;t actually back up.</li>
      </ul>
      <p>
        Spot a mistake, or something that&apos;s gone stale?{" "}
        <a href="mailto:help@remotelyjobs.example" className="text-accent hover:underline">
          Tell us
        </a>{" "}
        and we&apos;ll fix it.
      </p>
    </div>
  );
}
