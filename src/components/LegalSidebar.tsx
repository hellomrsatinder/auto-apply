import Link from "next/link";
import CookieSettingsLink from "./CookieSettingsLink";

const LINKS = [
  { label: "Privacy policy", href: "/privacy" },
  { label: "Terms of use", href: "/terms" },
  { label: "Cookie policy & settings", href: "/cookies" },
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
          <li>
            <CookieSettingsLink
              label="Do not sell or share my info"
              className="block w-full rounded-md px-2 py-1.5 text-left text-foreground/70 hover:bg-black/[0.03]"
            />
          </li>
          <li>
            <Link href="/#faq" className="block rounded-md px-2 py-1.5 text-foreground/70 hover:bg-black/[0.03]">
              How we rank jobs
            </Link>
          </li>
          <li>
            <Link href="/accessibility" className="block rounded-md px-2 py-1.5 text-foreground/70 hover:bg-black/[0.03]">
              Accessibility
            </Link>
          </li>
          <li>
            <Link href="/trust-safety" className="block rounded-md px-2 py-1.5 text-foreground/70 hover:bg-black/[0.03]">
              Trust &amp; safety
            </Link>
          </li>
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
