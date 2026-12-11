// Thin Resend wrapper - never throws, logs and returns false when
// RESEND_API_KEY/RESEND_FROM_EMAIL aren't set, same "best-effort" convention
// as src/lib/enrichment/providers.ts and src/lib/ai/providers.ts.
export async function sendEmail(to: string, subject: string, html: string): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!apiKey || !from) {
    console.log(`[email] Resend not configured - skipped "${subject}" to ${to}`);
    return false;
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to, subject, html }),
    });
    if (!res.ok) console.log(`[email] Resend returned ${res.status} for "${subject}" to ${to}`);
    return res.ok;
  } catch (err) {
    console.log(`[email] Resend request failed for "${subject}" to ${to}:`, err);
    return false;
  }
}
