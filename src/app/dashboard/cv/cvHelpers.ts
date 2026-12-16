export function startOfCurrentMonthIso(): string {
  const d = new Date();
  d.setUTCDate(1);
  d.setUTCHours(0, 0, 0, 0);
  return d.toISOString();
}

// Models sometimes wrap JSON in a code fence or add a stray sentence
// before/after it despite being told not to - this strips fencing and
// takes the outermost {...} span before parsing, rather than failing on
// output that's otherwise perfectly valid JSON.
export function parseJsonLoose(raw: string): unknown | null {
  const withoutFence = raw.replace(/```json|```/gi, "").trim();
  const start = withoutFence.indexOf("{");
  const end = withoutFence.lastIndexOf("}");
  if (start === -1 || end === -1 || end < start) return null;
  try {
    return JSON.parse(withoutFence.slice(start, end + 1));
  } catch {
    return null;
  }
}
