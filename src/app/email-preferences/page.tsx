import Link from "next/link";
import EmailPreferencesForm from "@/components/EmailPreferencesForm";

export const metadata = { title: "Email preferences" };

export default function EmailPreferencesPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-10 sm:px-6">
      <div className="animate-fade-in-up rounded-2xl border border-black/[0.06] bg-white p-8 shadow-sm">
        <span className="inline-block rounded-full bg-accent-soft px-3 py-1 text-xs font-bold text-accent uppercase">
          Preview — not live yet
        </span>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight">Email preferences</h1>
        <p className="mt-2 text-sm text-foreground/60">
          This is a preview of what email preference controls will look like. We don&apos;t send job
          alert, digest, career tip, product news, or partner offer emails yet, so nothing below is
          saved or sent — this page is just the design.
        </p>

        <div className="mt-6">
          <EmailPreferencesForm />
        </div>
      </div>

      <p className="mt-4 text-center text-xs text-foreground/40">
        <Link href="/privacy" className="underline-offset-2 hover:underline">
          Privacy policy
        </Link>
      </p>
    </div>
  );
}
