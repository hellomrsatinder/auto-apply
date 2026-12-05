-- Manually-maintained career page link for a company, shown alongside
-- the rest of its (scraped/enriched or manually-entered) details.
alter table companies
  add column career_page_url text;
