import Link from "next/link";

const LINKS = [
  { label: "Privacy policy", href: "/privacy" },
  { label: "Terms of use", href: "/terms" },
  { label: "Cookie policy & settings", href: "/cookies" },
  { label: "Do not sell or share my info", href: "/do-not-sell-or-share" },
  { label: "How we rank jobs", href: "/how-we-rank-jobs" },
  { label: "Accessibility", href: "/accessibility" },
  { label: "Trust & safety", href: "/trust-safety" },
];

export default function LegalSidebar({ current, toc }: { current: string; toc: string[] }) {
  return (
    <aside className="flex flex-col gap-6 lg:sticky lg:top-20 lg:self-start">
      <div>
        <p className="text-xs font-semibold tracking-wide text-foreground/40 uppercase">Legal &amp; policies</p>
        <ul className="mt-2 flex flex-col gap-1 text-sm">
          {LINKS.map((l) => (
            <li key={l.label}>
              <Link
                href={l.href}
                className={`block rounded-md px-2 py-1.5 ${l.label === current ? "bg-accent-soft font-medium text-accent" : "text-foreground/70 hover:bg-black/[0.03]"}`}
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-2 px-2 text-xs text-foreground/50">
          Questions?{" "}
          <a href="mailto:help@remotelyjobs.example" className="text-accent hover:underline">
            Contact us
          </a>
        </p>
      </div>

      <div>
        <p className="text-xs font-semibold tracking-wide text-foreground/40 uppercase">On this page</p>
        <ol className="mt-2 flex flex-col gap-1 text-sm">
          {toc.map((t, i) => (
            <li key={t}>
              <a href={`#s${i + 1}`} className="text-accent hover:underline">
                {t}
              </a>
            </li>
          ))}
        </ol>
      </div>
    </aside>
  );
}
