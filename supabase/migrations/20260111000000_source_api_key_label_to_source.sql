-- The key label describes what kind of key a source needs (e.g.
-- "scrape.do token") - one per source, not one per individual key,
-- since every key added to a source is the same kind/rotation pool.
alter table sources
  add column api_key_label text;

update sources s
set api_key_label = k.label
from (
  select distinct on (source_id) source_id, label
  from source_api_keys
  where label is not null
  order by source_id, created_at
) k
where k.source_id = s.id;

alter table source_api_keys
  drop column label;
