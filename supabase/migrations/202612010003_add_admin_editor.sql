-- Allow 'Admin' as a valid editor/owner on public.videos (managed by Management).

alter table public.videos drop constraint if exists videos_editor_check;
alter table public.videos add constraint videos_editor_check check (editor in ('Hamza', 'Nabeel', 'Admin'));
