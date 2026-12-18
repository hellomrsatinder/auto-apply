import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import AdSlot from "@/components/AdSlot";
import JobAlertsBanner from "@/components/JobAlertsBanner";
import { categoryColor } from "@/lib/blogColors";

export const metadata = {
  title: "Career guides",
  description: "Practical advice on finding, landing and thriving in a remote job.",
};

export const revalidate = 300;

function readMinutes(content: string | null) {
  const wordCount = (content ?? "").trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(wordCount / 200));
}

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category: activeCategory } = await searchParams;
  const supabase = await createClient();
  const { data: posts } = await supabase
    .from("blog_posts")
    .select("id, title, slug, category, content, seo_description, published_at, cover_image_url, profiles(full_name)")
    .eq("status", "published")
    .order("published_at", { ascending: false });

  type PostRow = {
    id: string;
    title: string;
    slug: string;
    category: string | null;
    content: string | null;
    seo_description: string | null;
    published_at: string | null;
    cover_image_url: string | null;
    profiles: { full_name: string | null } | { full_name: string | null }[] | null;
  };

  const allPosts = (posts ?? []) as unknown as PostRow[];
  const categories = [...new Set(allPosts.map((p) => p.category).filter((c): c is string => !!c))];
  const filtered = activeCategory ? allPosts.filter((p) => p.category === activeCategory) : allPosts;
  const [featured, ...rest] = filtered;

  function byline(p: PostRow) {
    const author = Array.isArray(p.profiles) ? p.profiles[0] : p.profiles;
    const name = author?.full_name ?? "Remotely Jobs team";
    return `${name} · ${readMinutes(p.content)} min read`;
  }

  return (
    <div>
      <div className="border-b border-black/[0.06] bg-white px-4 py-10 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <nav className="mb-4 flex items-center gap-1.5 text-xs text-foreground/50">
            <Link href="/" className="hover:text-accent">
              Home
            </Link>
            <span>›</span>
            <span>Resources</span>
            <span>›</span>
            <span className="text-foreground/70">Career guides</span>
          </nav>
          <h1 className="text-3xl font-extrabold tracking-tight">Career guides for remote work</h1>
          <p className="mt-2 max-w-xl text-sm text-foreground/60">
            Practical advice on finding, landing and thriving in a remote job.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        {categories.length > 0 && (
          <div className="flex flex-wrap gap-2">
            <Link
              href="/blog"
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                !activeCategory ? "bg-accent text-white" : "bg-background text-foreground/70 hover:bg-black/5"
              }`}
            >
              All
            </Link>
            {categories.map((c) => (
              <Link
                key={c}
                href={`/blog?category=${encodeURIComponent(c)}`}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                  activeCategory === c ? "bg-accent text-white" : "bg-background text-foreground/70 hover:bg-black/5"
                }`}
              >
                {c}
              </Link>
            ))}
          </div>
        )}

        {filtered.length === 0 && (
          <p className="mt-8 text-sm text-foreground/60">
            No guides published yet{activeCategory ? ` in ${activeCategory}` : ""} - check back soon.
          </p>
        )}

        {featured && (
          <Link
            href={`/blog/${featured.slug}`}
            className="animate-fade-in-up mt-8 flex flex-col overflow-hidden rounded-2xl border border-black/[0.06] bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md sm:flex-row"
          >
            <div
              className={`relative h-40 shrink-0 bg-cover bg-center sm:h-auto sm:w-80 ${featured.cover_image_url ? "" : categoryColor(featured.category)}`}
              style={featured.cover_image_url ? { backgroundImage: `url(${featured.cover_image_url})` } : undefined}
            >
              {featured.category && (
                <span className="absolute bottom-3 left-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-foreground">
                  Featured · {featured.category}
                </span>
              )}
            </div>
            <div className="flex-1 p-6">
              <h2 className="text-xl font-bold text-foreground">{featured.title}</h2>
              {featured.seo_description && (
                <p className="mt-2 text-sm text-foreground/60">{featured.seo_description}</p>
              )}
              <p className="mt-3 text-xs text-foreground/40">
                {byline(featured)}
                {featured.published_at && ` · ${new Date(featured.published_at).toLocaleDateString()}`}
              </p>
            </div>
          </Link>
        )}

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {rest.slice(0, 4).map((post, i) => (
            <Link
              key={post.id}
              href={`/blog/${post.slug}`}
              style={{ animationDelay: `${Math.min(i, 8) * 60}ms` }}
              className="animate-fade-in-up flex flex-col overflow-hidden rounded-2xl border border-black/[0.06] bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:border-accent/30 hover:shadow-md"
            >
              <div
                className={`h-28 bg-cover bg-center ${post.cover_image_url ? "" : categoryColor(post.category)}`}
                style={post.cover_image_url ? { backgroundImage: `url(${post.cover_image_url})` } : undefined}
              />
              <div className="p-4">
                {post.category && (
                  <p className="text-xs font-semibold text-accent">{post.category}</p>
                )}
                <h3 className="mt-1 font-semibold text-foreground">{post.title}</h3>
                <p className="mt-2 text-xs text-foreground/40">{byline(post)}</p>
              </div>
            </Link>
          ))}
        </div>

        {rest.length > 4 && (
          <>
            <div className="mt-8">
              <AdSlot slot="blog-listing-mid" />
            </div>
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {rest.slice(4).map((post, i) => (
                <Link
                  key={post.id}
                  href={`/blog/${post.slug}`}
                  style={{ animationDelay: `${Math.min(i, 8) * 60}ms` }}
                  className="animate-fade-in-up flex flex-col overflow-hidden rounded-2xl border border-black/[0.06] bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:border-accent/30 hover:shadow-md"
                >
                  <div
                    className={`h-28 bg-cover bg-center ${post.cover_image_url ? "" : categoryColor(post.category)}`}
                    style={post.cover_image_url ? { backgroundImage: `url(${post.cover_image_url})` } : undefined}
                  />
                  <div className="p-4">
                    {post.category && (
                      <p className="text-xs font-semibold text-accent">{post.category}</p>
                    )}
                    <h3 className="mt-1 font-semibold text-foreground">{post.title}</h3>
                    <p className="mt-2 text-xs text-foreground/40">{byline(post)}</p>
                  </div>
                </Link>
              ))}
            </div>
          </>
        )}

        <div className="mt-10 rounded-2xl border border-black/[0.06] bg-white p-5">
          <h2 className="font-semibold text-foreground">About these guides</h2>
          <p className="mt-1.5 text-sm text-foreground/60">
            Written and published by our team. Spot a mistake or something out of date?{" "}
            <a href="mailto:info@remotejobfeed.com" className="text-accent hover:underline">
              Tell us
            </a>
            .
          </p>
        </div>

        <div className="mt-10">
          <JobAlertsBanner />
        </div>
      </div>
    </div>
  );
}
