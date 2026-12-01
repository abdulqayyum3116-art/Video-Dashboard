alter table public.videos
  add column if not exists linkedin_codesquad_status boolean not null default false,
  add column if not exists linkedin_codesquad_published_at timestamptz;

-- Extend the existing management-only trigger to the new channel.
create or replace function public.enforce_management_publish_status()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  jwt jsonb := auth.jwt();
  is_management boolean := false;
begin
  -- Allow direct SQL / service migrations with no user JWT
  if jwt is null then
    return new;
  end if;

  is_management := (
    lower(coalesce(jwt ->> 'email', '')) in ('management@codesquad.ai', 'management@codesquad.com')
    or coalesce(jwt -> 'app_metadata' ->> 'role', '') in ('management', 'admin')
  );

  if tg_op = 'INSERT' then
    if not is_management and (
      new.facebook_instagram_status
      or new.facebook_instagram_published_at is not null
      or new.youtube_status
      or new.youtube_published_at is not null
      or new.linkedin_status
      or new.linkedin_codesquad_status
      or new.linkedin_published_at is not null
      or new.linkedin_codesquad_published_at is not null
      or new.threads_status
      or new.threads_published_at is not null
    ) then
      raise exception 'Only management can update platform publishing status.'
        using errcode = '42501';
    end if;
    return new;
  end if;

  if tg_op = 'UPDATE' then
    if not is_management and (
      new.facebook_instagram_status is distinct from old.facebook_instagram_status
      or new.facebook_instagram_published_at is distinct from old.facebook_instagram_published_at
      or new.youtube_status is distinct from old.youtube_status
      or new.youtube_published_at is distinct from old.youtube_published_at
      or new.linkedin_status is distinct from old.linkedin_status
      or new.linkedin_codesquad_status is distinct from old.linkedin_codesquad_status
      or new.linkedin_published_at is distinct from old.linkedin_published_at
      or new.linkedin_codesquad_published_at is distinct from old.linkedin_codesquad_published_at
      or new.threads_status is distinct from old.threads_status
      or new.threads_published_at is distinct from old.threads_published_at
    ) then
      raise exception 'Only management can update platform publishing status.'
        using errcode = '42501';
    end if;
    return new;
  end if;

  return new;
end;
$$;
