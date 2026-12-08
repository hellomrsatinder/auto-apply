-- Exa.ai (web-search API) as a last-resort enrichment provider, tried
-- only when Clearbit/Apollo and the free career-page guesser can't find
-- a company's career page URL or HQ country. Reuses the same
-- provider_credentials table/rotation as the other providers.
alter type enrichment_provider add value 'exa';
