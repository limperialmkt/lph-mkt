alter table posts drop constraint if exists posts_status_check;
alter table posts add constraint posts_status_check check (
  status in ('Draft for review', 'Planned', 'Designing', 'Ready for review', 'Approved', 'Posted')
);
