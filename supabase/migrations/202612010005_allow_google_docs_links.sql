-- Allow Google Drive, Google Vids, and Google Docs sharing URLs on public.videos.

alter table public.videos drop constraint if exists videos_drive_url_check;
alter table public.videos
  add constraint videos_drive_url_check
  check (drive_url ~ '^https://(drive|www\.drive|docs|drive\.usercontent)\.google\.com/.+');

alter table public.videos drop constraint if exists videos_captions_url_check;
alter table public.videos
  add constraint videos_captions_url_check
  check (
    captions_url is null
    or captions_url ~ '^https://(drive|www\.drive|docs|drive\.usercontent)\.google\.com/.+'
  );
