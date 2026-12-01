create extension if not exists "pgcrypto";

create table if not exists public.videos (
  id uuid primary key default gen_random_uuid(),
  editor text not null check (editor in ('Hamza', 'Nabeel')),
  topic text not null check (char_length(btrim(topic)) between 2 and 120),
  drive_url text not null check (drive_url ~ '^https://drive\.google\.com/.+'),
  facebook_instagram_status boolean not null default false,
  facebook_instagram_published_at timestamptz,
  youtube_status boolean not null default false,
  youtube_published_at timestamptz,
  linkedin_status boolean not null default false,
  linkedin_published_at timestamptz,
  threads_status boolean not null default false,
  threads_published_at timestamptz,
  created_by uuid references auth.users(id) on delete set null default auth.uid(),
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists videos_set_updated_at on public.videos;
create trigger videos_set_updated_at
before update on public.videos
for each row execute function public.set_updated_at();

revoke all on table public.videos from anon;
grant select, insert, update, delete on table public.videos to authenticated;

alter table public.videos enable row level security;

drop policy if exists "Authenticated users can read videos" on public.videos;
create policy "Authenticated users can read videos"
on public.videos for select
to authenticated
using ((select coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false)) = false);

drop policy if exists "Authenticated users can add videos" on public.videos;
create policy "Authenticated users can add videos"
on public.videos for insert
to authenticated
with check ((select coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false)) = false);

drop policy if exists "Authenticated users can update videos" on public.videos;
create policy "Authenticated users can update videos"
on public.videos for update
to authenticated
using ((select coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false)) = false)
with check ((select coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false)) = false);

drop policy if exists "Authenticated users can delete videos" on public.videos;
create policy "Authenticated users can delete videos"
on public.videos for delete
to authenticated
using ((select coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false)) = false);

create index if not exists videos_created_at_idx on public.videos (created_at desc);
create index if not exists videos_editor_created_at_idx on public.videos (editor, created_at desc);
create index if not exists videos_created_by_idx on public.videos (created_by) where created_by is not null;
create index if not exists videos_updated_by_idx on public.videos (updated_by) where updated_by is not null;
