import type { MetadataRoute } from "next";
import { createClient } from "@/lib/supabase/server";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const supabase = await createClient();

  const [{ data: jobs }, { data: posts }] = await Promise.all([
    supabase.from("jobs").select("id, posted_at").eq("status", "active"),
    supabase
      .from("blog_posts")
      .select("slug, published_at")
      .eq("status", "published"),
  ]);

  const jobEntries = (jobs ?? []).map((job) => ({
    url: `${siteUrl}/jobs/${job.id}`,
    lastModified: job.posted_at,
  }));

  const postEntries = (posts ?? []).map((post) => ({
    url: `${siteUrl}/blog/${post.slug}`,
    lastModified: post.published_at ?? undefined,
  }));

  return [
    { url: siteUrl, changeFrequency: "daily", priority: 1 },
    { url: `${siteUrl}/jobs`, changeFrequency: "hourly", priority: 0.9 },
    { url: `${siteUrl}/blog`, changeFrequency: "daily", priority: 0.5 },
    ...jobEntries,
    ...postEntries,
  ];
}
