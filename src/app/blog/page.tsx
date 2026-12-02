import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export const metadata = {
  title: "Blog",
  description: "Remote work guides and career advice.",
};

export const revalidate = 300;

export default async function BlogPage() {
  const supabase = await createClient();
  const { data: posts } = await supabase
    .from("blog_posts")
    .select("id, title, slug, category, published_at")
    .eq("status", "published")
    .order("published_at", { ascending: false });

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-semibold tracking-tight">Blog</h1>
      <div className="mt-6 grid grid-cols-1 gap-4">
        {(posts ?? []).length === 0 && (
          <p className="text-sm text-foreground/60">
            No posts published yet - check back soon.
          </p>
        )}
        {posts?.map((post, i) => (
          <Link
            key={post.id}
            href={`/blog/${post.slug}`}
            style={{ animationDelay: `${Math.min(i, 8) * 60}ms` }}
            className="animate-fade-in-up block rounded-xl border border-black/[0.06] bg-white p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-accent/30 hover:shadow-md"
          >
            <h2 className="font-medium">{post.title}</h2>
            {post.published_at && (
              <p className="mt-1 text-xs text-foreground/40">
                {new Date(post.published_at).toLocaleDateString()}
              </p>
            )}
          </Link>
        ))}
      </div>
    </div>
  );
}
