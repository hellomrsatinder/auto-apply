import { createHash } from "crypto";
import Parser from "rss-parser";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const maxDuration = 60;

function sourceHash(externalUrl: string) {
  return createHash("sha256").update(externalUrl.trim().toLowerCase()).digest("hex");
}

// WeWorkRemotely (and several other boards) title their RSS items
// "Company Name: Job Title". Fall back to the whole string as the
// title with an "Unknown" company when that pattern isn't present.
function splitTitle(raw: string) {
  const idx = raw.indexOf(": ");
  if (idx === -1) return { company: "Unknown", title: raw.trim() };
  return {
    company: raw.slice(0, idx).trim(),
    title: raw.slice(idx + 2).trim(),
  };
}

function stripHtml(html: string) {
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

export async function GET(request: Request) {
  const auth = request.headers.get("authorization");
  if (auth !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const supabase = createAdminClient();
  const parser = new Parser();

  const { data: sources, error: sourcesError } = await supabase
    .from("sources")
    .select("id, name, base_url")
    .eq("is_active", true)
    .eq("type", "rss");

  if (sourcesError) {
    return NextResponse.json({ error: sourcesError.message }, { status: 500 });
  }

  const { data: skills } = await supabase.from("skills").select("id, name");

  const summary: Record<string, { fetched: number; inserted: number; updated: number; skipped: number }> = {};

  for (const source of sources ?? []) {
    const stats = { fetched: 0, inserted: 0, updated: 0, skipped: 0 };
    summary[source.name] = stats;

    let feed;
    try {
      feed = await parser.parseURL(source.base_url);
    } catch (err) {
      console.error(`Failed to fetch source ${source.name}:`, err);
      continue;
    }

    for (const item of feed.items) {
      stats.fetched += 1;

      const link = item.link?.trim();
      const rawTitle = item.title?.trim();
      if (!link || !rawTitle) {
        stats.skipped += 1;
        continue;
      }

      const { company, title } = splitTitle(rawTitle);
      const description = stripHtml(item.contentSnippet || item.content || "");
      if (!description) {
        stats.skipped += 1;
        continue;
      }

      const hash = sourceHash(link);

      const { data: existing } = await supabase
        .from("jobs")
        .select("id")
        .eq("source_hash", hash)
        .maybeSingle();

      const { data: job, error } = await supabase
        .from("jobs")
        .upsert(
          {
            title,
            description,
            company_name: company,
            source_id: source.id,
            external_url: link,
            apply_method: "external_link",
            location_type: "remote",
            status: "active",
            source_hash: hash,
            posted_at: item.pubDate ? new Date(item.pubDate).toISOString() : new Date().toISOString(),
          },
          { onConflict: "source_hash" },
        )
        .select("id")
        .single();

      if (error || !job) {
        stats.skipped += 1;
        continue;
      }

      if (existing) {
        stats.updated += 1;
      } else {
        stats.inserted += 1;
      }

      // Light keyword tagging against the known skill list.
      const matched = (skills ?? []).filter((skill) =>
        `${title} ${description}`.toLowerCase().includes(skill.name.toLowerCase()),
      );
      if (matched.length > 0) {
        await supabase
          .from("job_skills")
          .upsert(
            matched.map((skill) => ({ job_id: job.id, skill_id: skill.id })),
            { onConflict: "job_id,skill_id" },
          );
      }
    }

    await supabase
      .from("sources")
      .update({ last_run_at: new Date().toISOString() })
      .eq("id", source.id);
  }

  return NextResponse.json({ ok: true, summary });
}
