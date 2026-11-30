import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-black/10 dark:border-white/10">
      <div className="mx-auto flex max-w-5xl flex-col gap-2 px-4 py-6 text-sm text-foreground/70 sm:flex-row sm:items-center sm:justify-between">
        <p>&copy; {new Date().getFullYear()} Remotely Jobs. Remote jobs only.</p>
        <div className="flex gap-4">
          <Link href="/privacy" className="hover:underline">
            Privacy policy
          </Link>
          <Link href="/terms" className="hover:underline">
            Terms of service
          </Link>
          <Link href="/blog" className="hover:underline">
            Blog
          </Link>
        </div>
      </div>
    </footer>
  );
}
