import { createAdminClient } from "@/lib/supabase/admin";

export type EnrichmentProvider = "clearbit" | "apollo" | "hunter" | "exa";

export type CompanyEnrichment = {
  domain: string | null;
  industry: string | null;
  teamSize: string | null;
  linkedinUrl: string | null;
  website: string | null;
  country: string | null;
};

export type ContactEnrichment = {
  name: string | null;
  email: string | null;
  linkedinUrl: string | null;
  source: EnrichmentProvider;
};

const HIRING_TITLES = [
  "recruiter",
  "talent acquisition",
  "talent partner",
  "hiring manager",
  "people operations",
  "human resources",
  "hr",
  "founder",
  "ceo",
  "cto",
];

function normalize(name: string) {
  return name.trim().toLowerCase().replace(/[^a-z0-9]/g, "");
}

// No provider keys configured yet - skip enrichment entirely rather
// than marking companies as "enriched" with nothing actually looked up
// (which would wrongly block a real lookup once keys are added later).
export async function hasAnyActiveProviderKey(): Promise<boolean> {
  const supabase = createAdminClient();
  const { count } = await supabase
    .from("provider_credentials")
    .select("id", { count: "exact", head: true })
    .eq("is_active", true);
  return (count ?? 0) > 0;
}

// All active keys for a provider, oldest first - a lookup works through
// this list in order and only moves to the next one once the current
// key comes back exhausted (401/403/429), same convention as the
// per-source keys in scraper.ts.
async function getActiveApiKeys(provider: EnrichmentProvider): Promise<{ id: string; api_key: string }[]> {
  const supabase = createAdminClient();
  const { data } = await supabase
    .from("provider_credentials")
    .select("id, api_key")
    .eq("provider", provider)
    .eq("is_active", true)
    .order("created_at");
  return data ?? [];
}

const EXHAUSTED_STATUSES = [401, 403, 429];

// Flips the key to inactive (shows as "Disabled" in Settings, same as
// an admin toggling it off) so it's skipped on every future lookup
// until someone replaces or re-enables it.
async function disableApiKey(id: string) {
  const supabase = createAdminClient();
  await supabase.from("provider_credentials").update({ is_active: false }).eq("id", id);
}

async function clearbitLookup(companyName: string): Promise<CompanyEnrichment | null> {
  const keys = await getActiveApiKeys("clearbit");
  if (keys.length === 0) return null;

  try {
    // Autocomplete is Clearbit's free, keyless endpoint - only the
    // company/find call below needs a key, so this only ever runs once
    // regardless of how many keys are configured.
    const suggestRes = await fetch(
      `https://autocomplete.clearbit.com/v1/companies/suggest?query=${encodeURIComponent(companyName)}`,
    );
    if (!suggestRes.ok) return null;
    const suggestions = (await suggestRes.json()) as { name: string; domain: string }[];
    const match = suggestions.find((s) => normalize(s.name) === normalize(companyName));
    if (!match) return null; // no confident match - never guess which company this is

    for (const key of keys) {
      const companyRes = await fetch(
        `https://company.clearbit.com/v2/companies/find?domain=${encodeURIComponent(match.domain)}`,
        { headers: { Authorization: `Bearer ${key.api_key}` } },
      );
      if (companyRes.ok) {
        const company = await companyRes.json();
        return {
          domain: match.domain,
          industry: company?.category?.industry ?? null,
          teamSize: company?.metrics?.employeesRange ?? (company?.metrics?.employees ? String(company.metrics.employees) : null),
          linkedinUrl: company?.linkedin?.handle ? `https://linkedin.com${company.linkedin.handle}` : null,
          website: match.domain,
          country: company?.geo?.country ?? null,
        };
      }
      if (EXHAUSTED_STATUSES.includes(companyRes.status)) {
        await disableApiKey(key.id);
        continue; // try the next key
      }
      break; // some other failure (e.g. domain not found) - no point trying more keys
    }
    // Still worth the domain/website we got for free from autocomplete,
    // even if every key is exhausted or the find call otherwise failed.
    return { domain: match.domain, industry: null, teamSize: null, linkedinUrl: null, website: match.domain, country: null };
  } catch {
    return null; // best-effort - never let a provider outage break the scraper
  }
}

async function apolloOrganizationLookup(companyName: string, domain: string | null): Promise<CompanyEnrichment | null> {
  const keys = await getActiveApiKeys("apollo");
  if (keys.length === 0) return null;

  for (const key of keys) {
    try {
      const res = await fetch("https://api.apollo.io/v1/organizations/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          api_key: key.api_key,
          ...(domain ? { q_organization_domains: domain } : { q_organization_name: companyName }),
        }),
      });
      if (!res.ok) {
        if (EXHAUSTED_STATUSES.includes(res.status)) {
          await disableApiKey(key.id);
          continue; // try the next key
        }
        return null;
      }
      const data = await res.json();
      const org = data?.organizations?.[0];
      if (!org) return null;
      if (!domain && normalize(org.name ?? "") !== normalize(companyName)) return null; // no domain to confirm by - require a name match

      return {
        domain: org.primary_domain ?? domain ?? null,
        industry: org.industry ?? null,
        teamSize: org.estimated_num_employees ? String(org.estimated_num_employees) : null,
        linkedinUrl: org.linkedin_url ?? null,
        website: org.website_url ?? domain ?? null,
        country: org.country ?? null,
      };
    } catch {
      return null;
    }
  }
  return null; // every key exhausted
}

async function apolloContacts(domain: string): Promise<ContactEnrichment[]> {
  const keys = await getActiveApiKeys("apollo");
  if (keys.length === 0) return [];

  for (const key of keys) {
    try {
      const res = await fetch("https://api.apollo.io/v1/mixed_people/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          api_key: key.api_key,
          q_organization_domains: domain,
          person_titles: HIRING_TITLES,
          per_page: 3,
        }),
      });
      if (!res.ok) {
        if (EXHAUSTED_STATUSES.includes(res.status)) {
          await disableApiKey(key.id);
          continue; // try the next key
        }
        return [];
      }
      const data = await res.json();
      const people = (data?.people ?? []) as { id: string; name: string; linkedin_url?: string }[];
      if (people.length === 0) return [];

      // Revealing a real email costs a credit - only do it for the single
      // best candidate, not every person in the search results. Reuses
      // this same key since the search above already succeeded on it.
      const top = people[0];
      let email: string | null = null;
      try {
        const matchRes = await fetch("https://api.apollo.io/v1/people/match", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ api_key: key.api_key, id: top.id }),
        });
        if (matchRes.ok) {
          const matched = await matchRes.json();
          email = matched?.person?.email ?? null;
        }
      } catch {
        // keep going without an email rather than failing the whole lookup
      }

      return [{ name: top.name ?? null, email, linkedinUrl: top.linkedin_url ?? null, source: "apollo" }];
    } catch {
      return [];
    }
  }
  return []; // every key exhausted
}

async function hunterContacts(domain: string): Promise<ContactEnrichment[]> {
  const keys = await getActiveApiKeys("hunter");
  if (keys.length === 0) return [];

  for (const key of keys) {
    try {
      const res = await fetch(
        `https://api.hunter.io/v2/domain-search?domain=${encodeURIComponent(domain)}&api_key=${key.api_key}`,
      );
      if (!res.ok) {
        if (EXHAUSTED_STATUSES.includes(res.status)) {
          await disableApiKey(key.id);
          continue; // this key is exhausted/invalid - move to the next one
        }
        return []; // some other failure - not a key problem, don't bother trying more
      }
      const data = await res.json();
      const emails = (data?.data?.emails ?? []) as {
        value: string;
        first_name?: string;
        last_name?: string;
        position?: string;
        confidence?: number;
      }[];
      if (emails.length === 0) return [];

      const best =
        emails.find((e) => e.position && HIRING_TITLES.some((t) => e.position!.toLowerCase().includes(t))) ?? emails[0];
      const name = [best.first_name, best.last_name].filter(Boolean).join(" ") || null;
      return [{ name, email: best.value, linkedinUrl: null, source: "hunter" }];
    } catch {
      return [];
    }
  }
  return []; // every key exhausted
}

const EXA_SEARCH_URL = "https://api.exa.ai/search";
const EXA_ANSWER_URL = "https://api.exa.ai/answer";

// Exa has no per-task endpoint - it's a general web-search/answer API,
// so every call here rotates through the same active-key list, same as
// the structured providers above.
async function exaFetch(
  url: string,
  body: Record<string, unknown>,
): Promise<{ results?: { url?: string }[]; answer?: string } | null> {
  const keys = await getActiveApiKeys("exa");

  for (const key of keys) {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "x-api-key": key.api_key, "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        if (EXHAUSTED_STATUSES.includes(res.status)) {
          await disableApiKey(key.id);
          continue; // try the next key
        }
        return null;
      }
      return await res.json();
    } catch {
      return null;
    }
  }
  return null; // every key exhausted, or none configured
}

function hostnameOf(website: string): string | null {
  try {
    return new URL(/^https?:\/\//i.test(website) ? website : `https://${website}`).hostname;
  } catch {
    return null;
  }
}

// Last-resort fallback once the free path-guesser (careerPage.ts) comes
// up empty - runs a web search instead of checking conventional paths,
// so it also works for companies with no known website at all.
export async function exaFindCareerPage(companyName: string, website: string | null): Promise<string | null> {
  const domain = website ? hostnameOf(website) : null;
  const data = await exaFetch(EXA_SEARCH_URL, {
    query: domain ? `${companyName} careers page site:${domain}` : `${companyName} official careers page`,
    numResults: 1,
    type: "auto",
  });
  const url = data?.results?.[0]?.url;
  return typeof url === "string" ? url : null;
}

// Last-resort fallback once Clearbit/Apollo can't confirm an HQ country.
// Exa's /answer is a generated answer rather than a structured field, so
// anything that isn't a short, confident country name is treated as no
// answer - never a guess.
async function exaFindCountry(companyName: string): Promise<string | null> {
  const data = await exaFetch(EXA_ANSWER_URL, {
    query: `What country is the company "${companyName}"'s headquarters located in? Reply with only the country name, nothing else.`,
  });
  const answer = typeof data?.answer === "string" ? data.answer.trim().replace(/\.$/, "") : null;
  if (!answer || answer.length > 40 || /don't know|not sure|no information|unable to find|unknown/i.test(answer)) {
    return null;
  }
  return answer;
}

// Best-effort, once-per-company enrichment. Returns null fields for
// anything no provider could confirm - never a guess.
export async function enrichCompany(
  companyName: string,
): Promise<{ company: CompanyEnrichment; contacts: ContactEnrichment[] }> {
  const clearbit = await clearbitLookup(companyName);
  const apolloOrg = await apolloOrganizationLookup(companyName, clearbit?.domain ?? null);
  const structuredCountry = clearbit?.country ?? apolloOrg?.country ?? null;

  const company: CompanyEnrichment = {
    domain: clearbit?.domain ?? apolloOrg?.domain ?? null,
    industry: clearbit?.industry ?? apolloOrg?.industry ?? null,
    teamSize: clearbit?.teamSize ?? apolloOrg?.teamSize ?? null,
    linkedinUrl: clearbit?.linkedinUrl ?? apolloOrg?.linkedinUrl ?? null,
    website: clearbit?.website ?? apolloOrg?.website ?? null,
    country: structuredCountry ?? (await exaFindCountry(companyName)),
  };

  let contacts: ContactEnrichment[] = [];
  if (company.domain) {
    contacts = await apolloContacts(company.domain);
    if (contacts.length === 0) contacts = await hunterContacts(company.domain);
  }

  return { company, contacts };
}
