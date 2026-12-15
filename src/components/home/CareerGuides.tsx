import Link from "next/link";
import { categoryColor } from "@/lib/blogColors";

export type CareerGuidePost = {
  slug: string;
  title: string;
  category: string | null;
  readMinutes: number;
  authorName: string;
};

export default function CareerGuides({ posts }: { posts: CareerGuidePost[] }) {
  if (posts.length === 0) return null;

  return (
    <section className="bg-background px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold tracking-wide text-accent uppercase">Career guides</span>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              Advice from people who hire remotely
            </h2>
          </div>
          <Link
            href="/blog"
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-accent hover:underline"
          >
            All guides <span aria-hidden>→</span>
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
          {posts.map((p) => (
            <Link
              key={p.slug}
              href={`/blog/${p.slug}`}
              className="group animate-fade-in-up overflow-hidden rounded-2xl border border-border bg-white transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className={`relative flex h-32 items-end p-4 ${categoryColor(p.category)}`}>
                {p.category && (
                  <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-accent shadow-sm">
                    {p.category}
                  </span>
                )}
              </div>
              <div className="p-5">
                <h3 className="font-bold text-foreground group-hover:text-accent">{p.title}</h3>
                <p className="mt-2 text-sm text-muted">
                  {p.authorName} · {p.readMinutes} min read
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
