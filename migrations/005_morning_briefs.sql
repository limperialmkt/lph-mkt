create table if not exists morning_briefs (
  brief_date date primary key,
  summary text not null default '',
  updated_at timestamptz not null default now()
);

create table if not exists morning_brief_items (
  id text primary key,
  brief_date date not null references morning_briefs(brief_date) on delete cascade,
  category text not null check (category in ('competitors', 'cambodia', 'platforms', 'trends')),
  title text not null,
  summary text not null default '',
  takeaway text not null default '',
  showroom text not null default 'both' check (showroom in ('lpl', 'lph', 'both')),
  published_on date,
  source_url text not null default '',
  source_label text not null default '',
  sort_order integer not null default 0
);

create table if not exists morning_brief_notes (
  id text primary key,
  brief_date date not null references morning_briefs(brief_date) on delete cascade,
  author_name text not null,
  body text not null,
  created_at timestamptz not null default now()
);
