create table if not exists catalog_terms (
  id text primary key,
  brand_id text not null references brands(id) on delete cascade,
  kind text not null check (kind in ('format', 'pillar', 'theme')),
  label text not null,
  sort_order integer not null default 0,
  unique (brand_id, kind, label)
);

insert into catalog_terms (id, brand_id, kind, label, sort_order)
select
  'ct-' || brand_id || '-' || kind || '-' || lpad(rn::text, 3, '0'),
  brand_id,
  kind,
  label,
  rn
from (
  select
    brand_id,
    kind,
    label,
    row_number() over (partition by brand_id, kind order by first_seen, label) as rn
  from (
    select brand_id, 'format' as kind, btrim(format) as label, min(post_date) as first_seen
    from posts
    where btrim(format) <> ''
    group by brand_id, btrim(format)
    union all
    select brand_id, 'pillar', btrim(pillar), min(post_date)
    from posts
    where btrim(pillar) <> ''
    group by brand_id, btrim(pillar)
    union all
    select brand_id, 'theme', btrim(theme), min(post_date)
    from posts
    where btrim(theme) <> ''
    group by brand_id, btrim(theme)
  ) grouped
) numbered
on conflict (brand_id, kind, label) do nothing;
