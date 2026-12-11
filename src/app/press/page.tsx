import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Press & media" };
export const revalidate = 60;

export default async function PressPage() {
  const supabase = await createClient();
  const [{ count: activeJobsCount }, jobsRes] = await Promise.all([
    supabase.from("jobs").select("id", { count: "exact", head: true }).eq("status", "active"),
    supabase.from("jobs").select("company_id").eq("status", "active").not("company_id", "is", null).limit(5000),
  ]);
  const companiesHiringCount = new Set((jobsRes.data ?? []).map((j) => j.company_id)).size;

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
            <span className="text-foreground/70">Press</span>
          </nav>
          <h1 className="text-3xl font-extrabold tracking-tight">Press &amp; media</h1>
          <p className="mt-2 max-w-xl text-sm text-foreground/60">
            Facts and contacts for journalists writing about remote work.
          </p>
        </div>
      </div>

      <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_280px]">
        <div className="rounded-2xl border border-black/[0.06] bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold tracking-tight">Remotely Jobs at a glance</h2>
          <ul className="mt-3 flex flex-col gap-1.5 text-sm text-foreground/70">
            <li>Live jobs: {activeJobsCount ?? 0}, re-checked daily</li>
            <li>Companies with an open role: {companiesHiringCount}</li>
            <li>Fees ever charged to job seekers: 0</li>
          </ul>

          <h2 className="mt-6 text-lg font-bold tracking-tight">Announcements</h2>
          <p className="mt-2 text-sm text-foreground/60">
            We don&apos;t have any press announcements yet — this section will list real ones
            as they happen, not placeholder examples.
          </p>
        </div>

        <aside className="flex flex-col gap-4">
          <div className="rounded-xl border border-black/[0.06] bg-white p-4 shadow-sm">
            <p className="font-semibold">Media contact</p>
            <a
              href="mailto:help@remotelyjobs.example?subject=Press%20inquiry"
              className="mt-1 block text-sm text-accent hover:underline"
            >
              help@remotelyjobs.example
            </a>
            <p className="mt-1 text-xs text-foreground/50">We read every message; no guaranteed reply time yet.</p>
          </div>

          <div className="rounded-xl border border-black/[0.06] bg-white p-4 shadow-sm">
            <p className="font-semibold">Brand basics</p>
            <div className="mt-2 flex gap-2">
              <span className="h-8 w-8 rounded-full border border-black/10" style={{ backgroundColor: "#40189d" }} />
            </div>
            <p className="mt-2 text-xs text-foreground/50">Poppins · Primary #40189D</p>
            <p className="mt-1 text-xs text-foreground/50">
              No downloadable logo kit yet — email us if you need assets.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
