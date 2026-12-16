create table if not exists team_members (
  id text primary key,
  name text not null,
  sort_order integer not null default 0
);

insert into team_members (id, name, sort_order) values
  ('tm-sreynich', 'Sreynich', 1),
  ('tm-mengheang', 'Mengheang', 2),
  ('tm-pisey', 'Pisey', 3),
  ('tm-devit', 'Devit', 4),
  ('tm-sales', 'Sales team', 5)
on conflict (id) do nothing;

alter table posts add column if not exists content_member_id text references team_members(id) on delete set null;
alter table posts add column if not exists shoot_member_id text references team_members(id) on delete set null;
alter table posts add column if not exists edit_member_id text references team_members(id) on delete set null;
alter table posts add column if not exists product_member_id text references team_members(id) on delete set null;
alter table posts add column if not exists talent_member_id text references team_members(id) on delete set null;

update posts set
  content_member_id = 'tm-sreynich',
  shoot_member_id = 'tm-mengheang',
  edit_member_id = 'tm-mengheang',
  product_member_id = null,
  talent_member_id = 'tm-sales'
where lower(format) like '%reel%'
   or lower(format) like '%tiktok%'
   or lower(format) like '%video%';

update posts set
  content_member_id = 'tm-sreynich',
  shoot_member_id = 'tm-mengheang',
  edit_member_id = 'tm-pisey',
  product_member_id = null,
  talent_member_id = null
where content_member_id is null;
