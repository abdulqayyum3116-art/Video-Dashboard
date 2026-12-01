-- Add optional thumbnail link column on public.videos.

alter table public.videos
  add column if not exists thumbnail_url text;

alter table public.videos
  drop constraint if exists videos_thumbnail_url_check;

alter table public.videos
  add constraint videos_thumbnail_url_check
  check (thumbnail_url is null or thumbnail_url ~ '^https://.+');
