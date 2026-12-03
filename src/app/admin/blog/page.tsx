import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin";
import ReviewActions from "./ReviewActions";

export const metadata = { title: "Admin · Blog content" };

export default async function BlogContentPage() {
  const supabase = createAdminClient();

  const [{ count: draftCount }, { count: reviewCount }, { count: publishedCount }, { data: inReview }, { data: posts }] =
    await Promise.all([
      supabase.from("blog_posts").select("*", { count: "exact", head: true }).eq("status", "draft"),
      supabase.from("blog_posts").select("*", { count: "exact", head: true }).eq("status", "review"),
      supabase.from("blog_posts").select("*", { count: "exact", head: true }).eq("status", "published"),
      supabase
        .from("blog_posts")
        .select("id, title, category, created_at, author:profiles(full_name)")
        .eq("status", "review")
        .order("created_at", { ascending: true }),
      supabase.from("blog_posts").select("id, status, author_id, author:profiles(full_name)"),
    ]);

  const writers = new Map<string, { name: string; drafts: number; review: number }>();
  for (const p of posts ?? []) {
    if (!p.author_id) continue;
    const author = Array.isArray(p.author) ? p.author[0] : p.author;
    const entry = writers.get(p.author_id) ?? { name: author?.full_name ?? "Unknown", drafts: 0, review: 0 };
    if (p.status === "draft") entry.drafts++;
    if (p.status === "review") entry.review++;
    writers.set(p.author_id, entry);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-foreground/50">Overview / Blog content</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">Blog content</h1>
        </div>
        <Link
          href="/blog"
          className="rounded-md border border-black/10 bg-white px-4 py-2 text-sm font-medium transition-colors hover:bg-black/[0.03]"
        >
          View live blog
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-black/[0.06] bg-white p-4 shadow-sm">
          <p className="text-2xl font-semibold tracking-tight">{draftCount ?? 0}</p>
          <p className="text-sm text-foreground/60">Drafts</p>
        </div>
        <div className="rounded-xl bg-warning-bg p-4 shadow-sm">
          <p className="text-2xl font-semibold tracking-tight text-warning-foreground">{reviewCount ?? 0}</p>
          <p className="text-sm text-warning-foreground">In review</p>
        </div>
        <div className="rounded-xl bg-accent p-4 text-white shadow-sm">
          <p className="text-2xl font-semibold tracking-tight">{publishedCount ?? 0}</p>
          <p className="text-sm text-white/80">Published</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_300px]">
        <div className="rounded-xl border border-black/[0.06] bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold tracking-tight">Waiting for your review</h2>
          <p className="mt-1 text-sm text-foreground/60">Guides need approval before they&apos;re published.</p>
          <div className="mt-4 space-y-3">
            {(inReview ?? []).length === 0 && <p className="text-sm text-foreground/60">Nothing waiting on you.</p>}
            {inReview?.map((post) => {
              const author = Array.isArray(post.author) ? post.author[0] : post.author;
              return (
                <div key={post.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-black/[0.06] p-3">
                  <div className="min-w-0">
                    <p className="font-medium">{post.title}</p>
                    <p className="text-xs text-foreground/50">
                      {author?.full_name ?? "Unknown"} · {post.category ?? "Uncategorized"} · sent{" "}
                      {new Date(post.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <ReviewActions postId={post.id} />
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl border border-black/[0.06] bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold tracking-tight">Writers</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {[...writers.entries()].map(([id, w]) => (
              <li key={id} className="flex items-center justify-between">
                <span>{w.name}</span>
                <span className="text-foreground/50">
                  {w.review} in review · {w.drafts} drafts
                </span>
              </li>
            ))}
            {writers.size === 0 && <p className="text-foreground/60">No writers yet.</p>}
          </ul>
        </div>
      </div>
    </div>
  );
}
