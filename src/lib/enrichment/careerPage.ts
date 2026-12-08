// Most company sites put their job listings at one of a handful of
// conventional paths off the homepage. Checking those directly costs
// nothing (no API key, no quota) and finds a career page without any
// third-party provider - this runs before/instead of falling back to a
// paid search API.
const CAREER_PAGE_PATHS = ["/careers", "/jobs", "/careers/open-positions", "/company/careers", "/about/careers", "/join-us"];

function candidateUrl(website: string, path: string): string | null {
  try {
    const base = /^https?:\/\//i.test(website) ? website : `https://${website}`;
    return new URL(path, base).toString();
  } catch {
    return null;
  }
}

// Fires every candidate path in parallel (bounding wall-clock time to one
// timeout instead of one per path) and returns the first, in priority
// order, that actually resolved - null if none of them do.
export async function guessCareerPageUrl(website: string): Promise<string | null> {
  const candidates = CAREER_PAGE_PATHS.map((path) => candidateUrl(website, path)).filter((u): u is string => !!u);
  if (candidates.length === 0) return null;

  const results = await Promise.allSettled(
    candidates.map((url) =>
      fetch(url, { redirect: "follow", signal: AbortSignal.timeout(5000) }).then((res) => ({
        finalUrl: res.url,
        ok: res.ok,
      })),
    ),
  );

  for (const result of results) {
    if (result.status === "fulfilled" && result.value.ok) return result.value.finalUrl;
  }
  return null;
}
