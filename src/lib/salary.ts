// Salary ranges are free text (e.g. "$120k – $150k", "€80k – €100k + equity"),
// so "top paying" is a rough heuristic: pull every number out of the string,
// scale k/m suffixes, and take the largest. Restricted to $ and € ranges only -
// mixing in other currencies without a conversion rate would silently rank a
// much smaller amount (e.g. ₹2,000,000/yr ≈ $24k) above a genuine $250k role.
function parseNumberToken(token: string): number {
  if (/^\d{1,3}(,\d{3})+$/.test(token)) return Number(token.replace(/,/g, ""));
  if (/^\d+,\d{1,2}$/.test(token)) return Number(token.replace(",", "."));
  return Number(token.replace(/,/g, ""));
}

export function extractMaxSalaryValue(salaryRange: string | null): number {
  if (!salaryRange) return 0;
  if (!/[$€]/.test(salaryRange)) return 0;
  const matches = salaryRange.matchAll(/([\d][\d,.]*)\s*([km])?/gi);
  let max = 0;
  for (const m of matches) {
    const raw = parseNumberToken(m[1]);
    if (!Number.isFinite(raw)) continue;
    const suffix = m[2]?.toLowerCase();
    const value = suffix === "k" ? raw * 1_000 : suffix === "m" ? raw * 1_000_000 : raw;
    if (value > max) max = value;
  }
  return max;
}

export function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const hours = Math.round(diffMs / (1000 * 60 * 60));
  if (hours < 1) return "just now";
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.round(hours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}
