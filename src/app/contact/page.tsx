import type { Metadata } from "next";
import Link from "next/link";
import ContactForm from "@/components/ContactForm";

export const metadata: Metadata = { title: "Contact us" };

const CARDS = [
  {
    title: "Job seekers & accounts",
    subject: "Account help",
    hint: "Sign-in, applications, your profile",
  },
  {
    title: "Employers",
    subject: "Employer question",
    hint: "Posting, billing, verification",
  },
  {
    title: "Privacy requests",
    subject: "Privacy request",
    hint: "Access, delete or correct your data",
  },
  {
    title: "Press",
    subject: "Press inquiry",
    hint: "Media and interviews",
  },
];

export default function ContactPage() {
  return (
    <div>
      <div className="border-b border-black/[0.06] bg-white px-4 py-10 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <nav className="mb-4 flex items-center gap-1.5 text-xs text-foreground/50">
            <Link href="/" className="hover:text-accent">
              Home
            </Link>
            <span>›</span>
            <span>Company</span>
            <span>›</span>
            <span className="text-foreground/70">Contact</span>
          </nav>
          <h1 className="text-3xl font-extrabold tracking-tight">Contact us</h1>
          <p className="mt-2 max-w-xl text-sm text-foreground/60">
            We&apos;re a remote team, so the fastest way to reach us is by message. We don&apos;t
            promise a reply time yet, but we read every one.
          </p>
        </div>
      </div>

      <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_280px]">
        <div className="rounded-2xl border border-black/[0.06] bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold tracking-tight">Send us a message</h2>
          <div className="mt-4">
            <ContactForm />
          </div>
        </div>

        <aside className="flex flex-col gap-4">
          {CARDS.map((c) => (
            <div key={c.title} className="rounded-xl border border-black/[0.06] bg-white p-4 shadow-sm">
              <p className="font-semibold">{c.title}</p>
              <a
                href={`mailto:help@remotelyjobs.example?subject=${encodeURIComponent(c.subject)}`}
                className="mt-1 block text-sm text-accent hover:underline"
              >
                help@remotelyjobs.example
              </a>
              <p className="mt-1 text-xs text-foreground/50">{c.hint}</p>
            </div>
          ))}

          <div className="rounded-xl border border-black/[0.06] bg-white p-4 shadow-sm">
            <p className="font-semibold">Postal address</p>
            <p className="mt-1 text-sm text-foreground/60">[YOUR COMPANY NAME]</p>
            <p className="text-sm text-foreground/60">[STREET ADDRESS]</p>
            <p className="text-sm text-foreground/60">[CITY, POSTCODE, COUNTRY]</p>
          </div>

          <div className="rounded-xl border border-black/[0.06] bg-white p-4 shadow-sm">
            <p className="font-semibold">Looking for answers?</p>
            <p className="mt-1 text-sm text-foreground/60">
              Most questions are answered in the{" "}
              <Link href="/help" className="text-accent hover:underline">
                Help center
              </Link>
              .
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
