import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-black/[0.06] bg-surface">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 text-sm text-foreground/60 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>&copy; {new Date().getFullYear()} Remotely Jobs. Remote jobs only.</p>
        <div className="flex gap-5">
          <Link href="/privacy" className="transition-colors hover:text-accent">
            Privacy policy
          </Link>
          <Link href="/terms" className="transition-colors hover:text-accent">
            Terms of service
          </Link>
          <Link href="/blog" className="transition-colors hover:text-accent">
            Blog
          </Link>
        </div>
      </div>
    </footer>
  );
}
