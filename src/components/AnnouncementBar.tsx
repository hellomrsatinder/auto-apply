import Link from "next/link";

export default function AnnouncementBar() {
  return (
    <div className="bg-sidebar px-4 py-2 text-center text-xs text-sidebar-foreground sm:text-sm">
      New remote jobs are added every day.{" "}
      <Link href="/jobs" className="font-medium text-white underline underline-offset-2 hover:no-underline">
        Browse what&apos;s live now →
      </Link>
    </div>
  );
}
