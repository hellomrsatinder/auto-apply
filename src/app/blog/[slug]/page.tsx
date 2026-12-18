import type { Metadata } from "next";
import { Fragment } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AdSlot from "@/components/AdSlot";
import JobAlertsBanner from "@/components/JobAlertsBanner";
import BlogInline from "@/components/BlogInline";
import { parseBlogContent, headingsOf } from "@/lib/blogContent";
import { avatarColor, initials } from "@/lib/avatar";

type PostRow = {
  id: string;
  title: string;
  slug: string;
  content: string;
  category: string | null;
  seo_description: string | null;
  published_at: string | null;
  created_at: string;
  cover_image_url: string | null;
  profiles: { full_name: string | null } | { full_name: string | null }[] | null;
};

function readMinutes(content: string | null) {
  const wordCount = (content ?? "").trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(wordCount / 200));
}

async function getPost(slug: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("blog_posts")
    .select(
      "id, title, slug, content, category, seo_description, published_at, created_at, cover_image_url, profiles(full_name)",
    )
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  return data as unknown as PostRow | null;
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
    title: post.title,
    description: post.seo_description || post.content.slice(0, 160),
    openGraph: post.cover_image_url ? { images: [post.cover_image_url] } : undefined,
  };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  const supabase = await createClient();
  const [{ count: activeJobsCount }, { data: relatedRaw }] = await Promise.all([
    supabase.from("jobs").select("id", { count: "exact", head: true }).eq("status", "active"),
    post.category
      ? supabase
          .from("blog_posts")
          .select("title, slug")
          .eq("status", "published")
          .eq("category", post.category)
          .neq("id", post.id)
          .order("published_at", { ascending: false })
          .limit(3)
      : supabase
          .from("blog_posts")
          .select("title, slug")
          .eq("status", "published")
          .neq("id", post.id)
          .order("published_at", { ascending: false })
          .limit(3),
  ]);

  const author = Array.isArray(post.profiles) ? post.profiles[0] : post.profiles;
  const authorName = author?.full_name ?? "Remotely Jobs team";
  const blocks = parseBlogContent(post.content);
  const headings = headingsOf(blocks);
  const updated = post.published_at ?? post.created_at;

  return (
    <div>
      <div className="border-b border-black/[0.06] bg-white px-4 py-10 sm:px-6">
        <div className="mx-auto max-w-3xl">
          <nav className="mb-4 flex items-center gap-1.5 text-xs text-foreground/50">
            <Link href="/" className="hover:text-accent">
              Home
            </Link>
            <span>›</span>
            <Link href="/blog" className="hover:text-accent">
              {post.category === "Employers" ? "Employers" : "Career guides"}
            </Link>
            {post.category === "Employers" ? (
              <>
                <span>›</span>
                <span className="text-foreground/70">{post.title}</span>
              </>
            ) : (
              post.category && (
                <>
                  <span>›</span>
                  <span className="text-foreground/70">{post.category}</span>
                </>
              )
            )}
          </nav>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{post.title}</h1>
          {post.seo_description && (
            <p className="mt-3 text-base text-foreground/60">{post.seo_description}</p>
          )}
          <div className="mt-5 flex items-center gap-3">
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white ${avatarColor(authorName)}`}
            >
              {initials(authorName)}
            </span>
            <div className="text-xs text-foreground/50">
              <p className="font-semibold text-foreground">By {authorName}</p>
              <p>
                Updated {new Date(updated).toLocaleDateString()} · {readMinutes(post.content)} min read
              </p>
            </div>
          </div>
          {post.cover_image_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={post.cover_image_url}
              alt=""
              className="mt-6 aspect-video w-full rounded-2xl object-cover"
            />
          )}
        </div>
      </div>

      <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_280px]">
        <article className="animate-fade-in-up rounded-2xl border border-black/[0.06] bg-white p-6 shadow-sm sm:p-8">
          {headings.length > 1 && (
            <div className="mb-6 rounded-xl bg-background p-4 text-sm">
              <p className="font-semibold">In this guide</p>
              <ul className="mt-2 flex flex-col gap-1.5">
                {headings.map((h) => (
                  <li key={h.id}>
                    <a href={`#${h.id}`} className="text-accent hover:underline">
                      {h.text}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="prose prose-sm max-w-none">
            {blocks.map((block, i) => {
              const midpoint = Math.floor(blocks.length / 2);
              if (block.type === "h2") {
                return (
                  <h2 key={i} id={block.id} className="scroll-mt-24 text-lg font-bold">
                    {block.text}
                  </h2>
                );
              }
              if (block.type === "callout") {
                return (
                  <div key={i} className="not-prose my-4 rounded-xl bg-accent-soft p-4 text-sm text-foreground">
                    <BlogInline text={block.text} />
                  </div>
                );
              }
              if (block.type === "ul") {
                return (
                  <ul key={i}>
                    {block.items.map((item, j) => (
                      <li key={j}>
                        <BlogInline text={item} />
                      </li>
                    ))}
                  </ul>
                );
              }
              if (block.type === "checklist") {
                return (
                  <ul key={i} className="not-prose my-4 flex flex-col gap-2">
                    {block.items.map((item, j) => (
                      <li key={j} className="flex items-start gap-2 text-sm">
                        <input type="checkbox" className="mt-1 h-4 w-4 shrink-0 rounded border-black/20 accent-accent" />
                        <span>
                          <BlogInline text={item} />
                        </span>
                      </li>
                    ))}
                  </ul>
                );
              }
              if (i === midpoint && blocks.length > 4) {
                return (
                  <Fragment key={i}>
                    <div className="not-prose my-6">
                      <AdSlot slot="blog-post-in-article" />
                    </div>
                    <p>
                      <BlogInline text={block.text} />
                    </p>
                  </Fragment>
                );
              }
              return (
                <p key={i}>
                  <BlogInline text={block.text} />
                </p>
              );
            })}
          </div>

          {post.category === "Employers" && (
            <div className="mt-6 flex flex-wrap gap-2">
              <Link
                href="/signup?as=hiring"
                className="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground transition-colors hover:bg-accent-hover"
              >
                Post a job
              </Link>
              <Link
                href="/pricing/employers"
                className="rounded-full border border-black/10 px-5 py-2.5 text-sm font-medium transition-colors hover:bg-black/[0.03]"
              >
                See pricing
              </Link>
            </div>
          )}

          <div className="mt-8 border-t border-black/[0.06] pt-4 text-xs text-foreground/40">
            Found an error?{" "}
            <a
              href={`mailto:info@remotejobfeed.com?subject=${encodeURIComponent(`Correction: ${post.title}`)}`}
              className="text-accent hover:underline"
            >
              Let us know
            </a>
            . Read our{" "}
            <Link href="/editorial-standards" className="text-accent hover:underline">
              editorial standards
            </Link>
            .
          </div>
        </article>

        <aside className="flex flex-col gap-4">
          {post.category === "Employers" ? (
            <div className="animate-fade-in-up rounded-2xl bg-accent p-5 text-white shadow-sm">
              <h2 className="text-base font-bold">Hiring remotely?</h2>
              <p className="mt-1.5 text-sm text-white/70">
                Posting isn&apos;t self-serve yet — reach out and we&apos;ll get your role listed.
              </p>
              <Link
                href="/signup?as=hiring"
                className="mt-3 block rounded-full bg-white px-4 py-2 text-center text-sm font-semibold text-accent"
              >
                Post a job
              </Link>
            </div>
          ) : (
            <div className="animate-fade-in-up rounded-2xl bg-accent p-5 text-white shadow-sm">
              <h2 className="text-base font-bold">Only checked, real remote jobs</h2>
              <p className="mt-1.5 text-sm text-white/70">
                {activeJobsCount ?? 0}+ live jobs, each tagged remote, hybrid or onsite before it goes live.
              </p>
              <Link
                href="/jobs"
                className="mt-3 block rounded-full bg-white px-4 py-2 text-center text-sm font-semibold text-accent"
              >
                Browse jobs
              </Link>
            </div>
          )}

          <AdSlot slot="blog-post-sidebar" />

          {(relatedRaw ?? []).length > 0 && (
            <div className="animate-fade-in-up rounded-2xl border border-black/[0.06] bg-white p-5 shadow-sm">
              <h2 className="text-sm font-semibold">Related guides</h2>
              <ul className="mt-3 flex flex-col gap-2 text-sm">
                {relatedRaw?.map((r) => (
                  <li key={r.slug}>
                    <Link href={`/blog/${r.slug}`} className="text-accent hover:underline">
                      {r.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>

      <div className="mx-auto max-w-5xl px-4 pb-10 sm:px-6">
        <JobAlertsBanner />
      </div>
    </div>
  );
}
