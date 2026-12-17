create table presence (
  client_id text primary key,
  name text not null,
  showroom text not null,
  section text not null,
  last_seen timestamptz not null default now()
);

create table team_events (
  id text primary key,
  kind text not null,
  actor_name text not null,
  showroom text not null default '',
  summary text not null,
  created_at timestamptz not null default now(),
  constraint team_events_kind_check check (kind in ('access', 'edit'))
);

create index team_events_created_idx on team_events (created_at desc, id desc);

create table sync_clock (
  id integer primary key,
  revision timestamptz not null default now()
);

insert into sync_clock (id, revision) values (1, now());
