-- Clearbit closed standalone signups to new customers, so People Data
-- Labs replaces it as the primary structured company-data provider.
-- The old 'clearbit' enum value is left in place (Postgres can't drop
-- an enum value without recreating the type) but the app no longer
-- offers it as an option or reads/writes rows with that provider.
alter type enrichment_provider add value 'peopledatalabs';
