create table performance_snapshots (
  showroom text primary key,
  payload text not null,
  updated_at timestamptz not null default now(),
  constraint performance_showroom_check check (showroom in ('lpl', 'lph'))
);
