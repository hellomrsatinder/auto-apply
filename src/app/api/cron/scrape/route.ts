import { NextResponse } from "next/server";
import { runScraper } from "@/lib/scraper";
import { matchJobAlerts } from "@/lib/alerts";
import { matchAutoApply } from "@/lib/autoApply";

export const maxDuration = 60;

export async function GET(request: Request) {
  const auth = request.headers.get("authorization");
  if (auth !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const runStartedAt = Date.now();
  try {
    const summary = await runScraper();

    // Right after a scrape is the natural time new alert matches would
    // appear - appended here instead of its own cron job (the Hobby plan
    // already has two). Bounded slice of the shared 60s maxDuration so a
    // slow alerts pass can't push the whole request past it.
    let alerts: { processed: number; notified: number } | { error: string };
    try {
      const alertsDeadline = Math.min(runStartedAt + 55_000, Date.now() + 8_000);
      alerts = await matchJobAlerts(alertsDeadline);
    } catch (err) {
      alerts = { error: err instanceof Error ? err.message : "Alert matching failed" };
    }

    // Same bounded-slice pattern as alerts above - runs after it so alert
    // matching (user-facing notifications) isn't starved by this.
    let autoApply: { processed: number; queued: number } | { error: string };
    try {
      const autoApplyDeadline = Math.min(runStartedAt + 55_000, Date.now() + 8_000);
      autoApply = await matchAutoApply(autoApplyDeadline);
    } catch (err) {
      autoApply = { error: err instanceof Error ? err.message : "Auto-apply matching failed" };
    }

    return NextResponse.json({ ok: true, summary, alerts, autoApply });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Scrape failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
