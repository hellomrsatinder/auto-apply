import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AdSlot from "@/components/AdSlot";

async function getPost(slug: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("blog_posts")
    .select("*")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  return data;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return { title: "Post not found" };
  return {
    title: post.seo_title || post.title,
    description: post.seo_description || post.content.slice(0, 160),
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <h1 className="animate-fade-in-up text-2xl font-semibold tracking-tight">{post.title}</h1>
      {post.published_at && (
        <p className="mt-1 text-xs text-foreground/40">
          {new Date(post.published_at).toLocaleDateString()}
        </p>
      )}
      <div className="mt-6">
        <AdSlot slot="blog-post-top" />
      </div>
      <article className="prose prose-sm mt-6 max-w-none whitespace-pre-wrap">
        {post.content}
      </article>
    </div>
  );
}
