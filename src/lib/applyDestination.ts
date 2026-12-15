// A scraped job's apply_url/external_url often isn't the employer's own
// site at all - it's the job-board listing page itself (e.g. Wellfound
// never gives us the employer's real apply link, only its own listing
// URL). Labeling that "Apply on {company}'s site" misrepresents the
// actual destination, so every apply CTA built from a job's link should
// go through this first.
const AGGREGATOR_HOSTS: Record<string, string> = {
  "wellfound.com": "Wellfound",
  "www.wellfound.com": "Wellfound",
  "angel.co": "Wellfound",
  "linkedin.com": "LinkedIn",
  "www.linkedin.com": "LinkedIn",
  "remoteok.com": "RemoteOK",
  "www.remoteok.com": "RemoteOK",
  "remotive.com": "Remotive",
  "www.remotive.com": "Remotive",
  "weworkremotely.com": "We Work Remotely",
  "www.weworkremotely.com": "We Work Remotely",
};

export function describeApplyDestination(url: string | null | undefined, companyName: string) {
  if (!url) return null;
  let hostname: string;
  try {
    hostname = new URL(url).hostname.toLowerCase();
  } catch {
    return { label: `Apply on ${companyName}'s site`, isCompanySite: true };
  }
  const aggregator = AGGREGATOR_HOSTS[hostname];
  if (aggregator) {
    return { label: `View original listing on ${aggregator}`, isCompanySite: false };
  }
  return { label: `Apply on ${companyName}'s site`, isCompanySite: true };
}
