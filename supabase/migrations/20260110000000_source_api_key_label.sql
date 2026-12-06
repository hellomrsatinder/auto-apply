-- A free-text label so an admin can note what a key is/for (e.g.
-- "scrape.do token") without having to remember from the masked value.
alter table source_api_keys
  add column label text;
