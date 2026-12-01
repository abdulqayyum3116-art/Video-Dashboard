-- Add optional Google Drive captions file link on public.videos.

alter table public.videos
  add column if not exists captions_url text;

alter table public.videos
  drop constraint if exists videos_captions_url_check;

alter table public.videos
  add constraint videos_captions_url_check
  check (captions_url is null or captions_url ~ '^https://drive\.google\.com/.+');
