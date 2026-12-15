import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/blogContent";

export const metadata: Metadata = { title: "Sitemap" };
export const revalidate = 300;

type Group = { heading: string; links: { label: string; href: string }[] };

export default async function SitemapPage() {
  const supabase = await createClient();
  const [{ data: categories }, { data: posts }] = await Promise.all([
    supabase.from("job_categories").select("name").order("name"),
    supabase.from("blog_posts").select("title, slug").eq("status", "published").order("published_at", { ascending: false }),
  ]);

  const groups: Group[] = [
    {
      heading: "Find jobs",
      links: [
        { label: "Browse remote jobs", href: "/jobs" },
        { label: "Top-paying jobs", href: "/jobs?sort=salary" },
        { label: "Companies hiring", href: "/companies" },
        ...(categories ?? []).map((c) => ({
          label: `${c.name} jobs`,
          href: `/jobs/category/${slugify(c.name)}`,
        })),
      ],
    },
    {
      heading: "Job seekers",
      links: [
        { label: "Dashboard", href: "/dashboard" },
        { label: "Free tools", href: "/free-tools" },
        { label: "Salary insights", href: "/salaries" },
      ],
    },
    {
      heading: "Employers",
      links: [
        { label: "Post a job / hire with us", href: "/signup?as=hiring" },
        { label: "Pricing", href: "/pricing" },
      ],
    },
    {
      heading: "Resources",
      links: [
        { label: "Career guides", href: "/blog" },
        ...(posts ?? []).map((p) => ({ label: p.title, href: `/blog/${p.slug}` })),
        { label: "Free tools", href: "/free-tools" },
        { label: "Help center", href: "/help" },
      ],
    },
    {
      heading: "Company",
      links: [
        { label: "About us", href: "/about" },
        { label: "Contact", href: "/contact" },
        { label: "Trust & safety", href: "/trust-safety" },
        { label: "Careers", href: "/careers" },
        { label: "Press", href: "/press" },
      ],
    },
    {
      heading: "Legal",
      links: [
        { label: "Privacy policy", href: "/privacy" },
        { label: "Terms of use", href: "/terms" },
        { label: "Cookie policy & settings", href: "/cookies" },
        { label: "Do not sell or share my info", href: "/do-not-sell-or-share" },
        { label: "How we rank jobs", href: "/how-we-rank-jobs" },
        { label: "Accessibility", href: "/accessibility" },
      ],
    },
  ];

  return (
    <div>
      <div className="border-b border-black/[0.06] bg-white px-4 py-10 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <nav className="mb-4 flex items-center gap-1.5 text-xs text-foreground/50">
            <Link href="/" className="hover:text-accent">
              Home
            </Link>
            <span>›</span>
            <span className="text-foreground/70">Sitemap</span>
          </nav>
          <h1 className="text-3xl font-extrabold tracking-tight">Sitemap</h1>
          <p className="mt-2 max-w-xl text-sm text-foreground/60">Every public page on Remotely Jobs in one place.</p>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {groups.map((g) => (
            <div key={g.heading}>
              <h2 className="text-sm font-semibold text-foreground">{g.heading}</h2>
              <ul className="mt-2 flex flex-col gap-1.5 text-sm">
                {g.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-accent hover:underline">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <p className="mt-8 text-xs text-foreground/40">
          Search engines: see{" "}
          <Link href="/sitemap.xml" className="text-accent hover:underline">
            /sitemap.xml
          </Link>{" "}
          and{" "}
          <Link href="/robots.txt" className="text-accent hover:underline">
            /robots.txt
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
