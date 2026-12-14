import { createAdminClient } from "@/lib/supabase/admin";

export type EnrichmentProvider = "peopledatalabs" | "apollo" | "hunter" | "exa";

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

export type KeyTestResult = { ok: boolean; detail: string };

function statusDetail(status: number): string {
  if (status === 401 || status === 403) return "Invalid key";
  if (status === 402) return "Credit limit reached";
  if (status === 429) return "Rate limited";
  return `Unexpected response (${status})`;
}

// Checks one specific key against the cheapest endpoint each provider
// has for confirming a key works - never the rotation list, since the
// whole point here is testing exactly the key an admin clicked "Test"
// on, not whichever one the rotation would pick.
export async function testProviderKey(provider: EnrichmentProvider, apiKey: string): Promise<KeyTestResult> {
  try {
    if (provider === "apollo") {
      const res = await fetch("https://api.apollo.io/v1/auth/health", { headers: { "x-api-key": apiKey } });
      return res.ok ? { ok: true, detail: "Valid" } : { ok: false, detail: statusDetail(res.status) };
    }
    if (provider === "hunter") {
      const res = await fetch(`https://api.hunter.io/v2/account?api_key=${encodeURIComponent(apiKey)}`);
      return res.ok ? { ok: true, detail: "Valid" } : { ok: false, detail: statusDetail(res.status) };
    }
    if (provider === "peopledatalabs") {
      // No free account/whoami endpoint - a name unlikely to match
      // anything real still exercises auth without actually enriching
      // (and billing for) a real company. A 404 here still means the
      // key itself is valid.
      const res = await fetch(
        "https://api.peopledatalabs.com/v5/company/enrich?name=zzz-key-test-zzz&min_likelihood=10",
        { headers: { "X-Api-Key": apiKey } },
      );
      if (res.ok || res.status === 404) return { ok: true, detail: "Valid" };
      return { ok: false, detail: statusDetail(res.status) };
    }
    // exa - no free validation endpoint either; numResults: 1 keeps it
    // to the smallest possible billable search.
    const res = await fetch("https://api.exa.ai/search", {
      method: "POST",
      headers: { "x-api-key": apiKey, "Content-Type": "application/json" },
      body: JSON.stringify({ query: "test", numResults: 1 }),
    });
    return res.ok ? { ok: true, detail: "Valid" } : { ok: false, detail: statusDetail(res.status) };
  } catch {
    return { ok: false, detail: "Network error" };
  }
}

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

// 402 added for People Data Labs, which returns it when an account's
// credit limit is reached - the same "this key is used up" situation
// as the other providers' 429.
const EXHAUSTED_STATUSES = [401, 402, 403, 429];

// Flips the key to inactive (shows as "Disabled" in Settings, same as
// an admin toggling it off) so it's skipped on every future lookup
// until someone replaces or re-enables it.
async function disableApiKey(id: string) {
  const supabase = createAdminClient();
  await supabase.from("provider_credentials").update({ is_active: false }).eq("id", id);
}

function titleCase(s: string): string {
  return s.replace(/\b\w/g, (c) => c.toUpperCase());
}

// min_likelihood tells PDL itself to respond 404 ("no match") rather
// than a low-confidence guess, so we never have to second-guess a weak
// match client-side - same "never guess" rule the other providers follow.
// Verified directly against PDL's live API: a name-only lookup for an
// unambiguous, well-known company (e.g. Stripe, GitLab) still comes back
// with likelihood 3, while a nonsense name 404s even at likelihood 2 - so
// 2 is the right floor. The previous value of 6 was never reachable by a
// plain name lookup, which meant PDL 404'd on effectively every company
// and this provider was silently contributing nothing but the odd lucky
// match.
async function peopleDataLabsLookup(companyName: string): Promise<CompanyEnrichment | null> {
  const keys = await getActiveApiKeys("peopledatalabs");
  if (keys.length === 0) return null;

  for (const key of keys) {
    try {
      const res = await fetch(
        `https://api.peopledatalabs.com/v5/company/enrich?name=${encodeURIComponent(companyName)}&min_likelihood=2`,
        { headers: { "X-Api-Key": key.api_key } },
      );
      if (!res.ok) {
        if (EXHAUSTED_STATUSES.includes(res.status)) {
          await disableApiKey(key.id);
          continue; // try the next key
        }
        return null; // includes 404 "no match" - not a key problem, don't bother trying more
      }
      const data = await res.json();
      return {
        domain: typeof data?.website === "string" ? data.website : null,
        industry: data?.industry ?? null,
        teamSize: data?.size ?? (data?.employee_count ? String(data.employee_count) : null),
        linkedinUrl: typeof data?.linkedin_url === "string" ? `https://${data.linkedin_url}` : null,
        website: typeof data?.website === "string" ? data.website : null,
        country: typeof data?.location?.country === "string" ? titleCase(data.location.country) : null,
      };
    } catch {
      return null; // best-effort - never let a provider outage break the scraper
    }
  }
  return null; // every key exhausted
}

async function apolloOrganizationLookup(companyName: string, domain: string | null): Promise<CompanyEnrichment | null> {
  const keys = await getActiveApiKeys("apollo");
  if (keys.length === 0) return null;

  for (const key of keys) {
    try {
      const res = await fetch("https://api.apollo.io/v1/organizations/search", {
        method: "POST",
        // Apollo now rejects a key passed in the request body ("API key
        // must be passed in the X-Api-Key header") - verified directly
        // against the live API. Passing it in the body (the old way)
        // 422s every single call, which is why this lookup had been
        // silently returning nothing for every company.
        headers: { "Content-Type": "application/json", "x-api-key": key.api_key },
        body: JSON.stringify(domain ? { q_organization_domains: domain } : { q_organization_name: companyName }),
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
        headers: { "Content-Type": "application/json", "x-api-key": key.api_key },
        body: JSON.stringify({
          q_organization_domains: domain,
          person_titles: HIRING_TITLES,
          per_page: 3,
        }),
      });
      if (!res.ok) {
        // Verified directly against the live API: on a free/basic Apollo
        // plan this endpoint 403s with error_code "API_INACCESSIBLE" -
        // a plan limitation, true regardless of which key is used, not
        // this key being bad. Disabling the key on that would be wrong
        // (and would also take down apolloOrganizationLookup, which
        // shares the same key pool and works fine). Only a real
        // auth/quota failure (401/402/429, or a 403 that isn't this
        // specific plan-access error) should disable the key.
        const body = await res.json().catch(() => null);
        if (body?.error_code === "API_INACCESSIBLE") return [];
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
          headers: { "Content-Type": "application/json", "x-api-key": key.api_key },
          body: JSON.stringify({ id: top.id }),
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

export function hostnameOf(website: string): string | null {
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

// Last-resort fallback once People Data Labs/Apollo can't confirm an HQ country.
// Exa's /answer is a generated answer rather than a structured field, so
// anything that isn't a short, confident country name is treated as no
// answer - never a guess.
async function exaFindCountry(companyName: string): Promise<string | null> {
  const data = await exaFetch(EXA_ANSWER_URL, {
    query: `What country is the company "${companyName}"'s headquarters located in? Reply with only the country name, nothing else.`,
  });
  // Exa sometimes inlines citation markers like "[1][2]" into the answer
  // text itself (citations are also given separately, unused here) -
  // strip those before the sanity check, or they'd otherwise slip
  // through as part of a short, well-formed-looking answer.
  const answer = typeof data?.answer === "string" ? data.answer.replace(/\s*\[\d+\]/g, "").trim().replace(/\.$/, "") : null;
  if (!answer || answer.length > 40 || /don't know|not sure|no information|unable to find|unknown/i.test(answer)) {
    return null;
  }
  return answer;
}

// Contacts only, for a company whose other fields are already on file (or
// just don't matter here) - skips the company-info lookups enrichCompany()
// does, so finding a contact for a company that's only missing a contact
// doesn't re-spend PDL/Apollo org-lookup credits confirming data we already
// have. Only falls back to a fresh company-info lookup to find a domain
// when nothing on file gives us one.
export async function findCompanyContacts(
  companyName: string,
  knownDomain: string | null,
  knownWebsite: string | null,
): Promise<ContactEnrichment[]> {
  let domain = knownDomain ?? (knownWebsite ? hostnameOf(knownWebsite) : null);
  if (!domain) {
    const pdl = await peopleDataLabsLookup(companyName);
    domain = pdl?.domain ?? (await apolloOrganizationLookup(companyName, null))?.domain ?? null;
  }
  if (!domain) return [];

  const contacts = await apolloContacts(domain);
  return contacts.length > 0 ? contacts : await hunterContacts(domain);
}

// Best-effort, once-per-company enrichment. Returns null fields for
// anything no provider could confirm - never a guess.
export async function enrichCompany(
  companyName: string,
): Promise<{ company: CompanyEnrichment; contacts: ContactEnrichment[] }> {
  const pdl = await peopleDataLabsLookup(companyName);
  const apolloOrg = await apolloOrganizationLookup(companyName, pdl?.domain ?? null);
  const structuredCountry = pdl?.country ?? apolloOrg?.country ?? null;

  const company: CompanyEnrichment = {
    domain: pdl?.domain ?? apolloOrg?.domain ?? null,
    industry: pdl?.industry ?? apolloOrg?.industry ?? null,
    teamSize: pdl?.teamSize ?? apolloOrg?.teamSize ?? null,
    linkedinUrl: pdl?.linkedinUrl ?? apolloOrg?.linkedinUrl ?? null,
    website: pdl?.website ?? apolloOrg?.website ?? null,
    country: structuredCountry ?? (await exaFindCountry(companyName)),
  };

  let contacts: ContactEnrichment[] = [];
  if (company.domain) {
    contacts = await apolloContacts(company.domain);
    if (contacts.length === 0) contacts = await hunterContacts(company.domain);
  }

  return { company, contacts };
}
