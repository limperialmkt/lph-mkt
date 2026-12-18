alter table posts add column if not exists title text not null default '';
alter table posts add column if not exists tone_note text not null default '';
alter table posts add column if not exists boost boolean not null default false;
alter table posts add column if not exists boost_objective text not null default '';
alter table posts add column if not exists boost_member_id text references team_members (id) on delete set null;
alter table months add column if not exists strategy text not null default '';

insert into team_members (id, name, sort_order) values
  ('tm-sopheak', 'Sopheak', 1),
  ('tm-vakhim', 'Vakhim', 5)
on conflict (id) do update set name = excluded.name;

update team_members set sort_order = case id
  when 'tm-sopheak' then 1
  when 'tm-mengheang' then 2
  when 'tm-sreynich' then 3
  when 'tm-pisey' then 4
  when 'tm-vakhim' then 5
  when 'tm-sales' then 6
  when 'tm-devit' then 7
  else sort_order
end
where id in ('tm-sopheak', 'tm-mengheang', 'tm-sreynich', 'tm-pisey', 'tm-vakhim', 'tm-sales', 'tm-devit');
