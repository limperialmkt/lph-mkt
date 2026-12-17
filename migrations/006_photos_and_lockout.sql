create table post_photos (
  post_id text primary key references posts (id) on delete cascade,
  content_type text not null,
  bytes bytea not null,
  updated_at timestamptz not null default now()
);

create table login_attempts (
  client_key text primary key,
  fails integer not null,
  reset_at timestamptz not null
);

update week_themes
set summary = 'The Art of Detail: crystal, mirrors and craftsmanship.'
where id = 'lpl-week-3';

update month_notes
set body = '30 distinct products used, none repeated.'
where id = 'lpl-note-2';

delete from month_notes where id = 'lpl-note-3';

update products set aging_days = '' where aging_days <> '';

update products
set notes = ''
where notes ~* 'aging|days in stock|in stock days|stock age';
