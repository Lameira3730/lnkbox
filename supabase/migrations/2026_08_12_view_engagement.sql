-- Add campaign attribution and visible engagement duration to public CV views.

alter table public.views
  add column if not exists ref_company text,
  add column if not exists duration_seconds integer not null default 0,
  add column if not exists last_heartbeat_at timestamptz;

update public.views
set last_heartbeat_at = created_at
where last_heartbeat_at is null;

alter table public.views
  alter column last_heartbeat_at set default timezone('utc'::text, now()),
  alter column last_heartbeat_at set not null;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'views_duration_seconds_range'
      and conrelid = 'public.views'::regclass
  ) then
    alter table public.views
      add constraint views_duration_seconds_range
      check (duration_seconds between 0 and 86400);
  end if;
end
$$;

create index if not exists views_profile_ref_created_idx
  on public.views (profile_id, ref_company, created_at desc);
