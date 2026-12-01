-- Enforce per-editor visibility & write isolation in Postgres RLS,
-- while granting management full access across all editors.

drop policy if exists "Authenticated users can read videos" on public.videos;
create policy "Authenticated users can read videos"
on public.videos for select
to authenticated
using (
  (select coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false)) = false
  and (
    (select lower(coalesce(auth.jwt() ->> 'email', ''))) in ('management@codesquad.ai', 'management@codesquad.com')
    or (select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '')) in ('management', 'admin')
    or (
      editor = 'Hamza'
      and (
        (select lower(coalesce(auth.jwt() ->> 'email', ''))) in ('hamza@codesquad.ai', 'hamza@codesquad.com')
        or (select coalesce(auth.jwt() -> 'app_metadata' ->> 'editor', '')) = 'Hamza'
      )
    )
    or (
      editor = 'Nabeel'
      and (
        (select lower(coalesce(auth.jwt() ->> 'email', ''))) in ('nabeel@codesquad.ai', 'nabeel@codesquad.com')
        or (select coalesce(auth.jwt() -> 'app_metadata' ->> 'editor', '')) = 'Nabeel'
      )
    )
  )
);

drop policy if exists "Authenticated users can add videos" on public.videos;
create policy "Authenticated users can add videos"
on public.videos for insert
to authenticated
with check (
  (select coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false)) = false
  and (
    (select lower(coalesce(auth.jwt() ->> 'email', ''))) in ('management@codesquad.ai', 'management@codesquad.com')
    or (select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '')) in ('management', 'admin')
    or (
      editor = 'Hamza'
      and (
        (select lower(coalesce(auth.jwt() ->> 'email', ''))) in ('hamza@codesquad.ai', 'hamza@codesquad.com')
        or (select coalesce(auth.jwt() -> 'app_metadata' ->> 'editor', '')) = 'Hamza'
      )
    )
    or (
      editor = 'Nabeel'
      and (
        (select lower(coalesce(auth.jwt() ->> 'email', ''))) in ('nabeel@codesquad.ai', 'nabeel@codesquad.com')
        or (select coalesce(auth.jwt() -> 'app_metadata' ->> 'editor', '')) = 'Nabeel'
      )
    )
  )
);

drop policy if exists "Authenticated users can update videos" on public.videos;
create policy "Authenticated users can update videos"
on public.videos for update
to authenticated
using (
  (select coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false)) = false
  and (
    (select lower(coalesce(auth.jwt() ->> 'email', ''))) in ('management@codesquad.ai', 'management@codesquad.com')
    or (select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '')) in ('management', 'admin')
    or (
      editor = 'Hamza'
      and (
        (select lower(coalesce(auth.jwt() ->> 'email', ''))) in ('hamza@codesquad.ai', 'hamza@codesquad.com')
        or (select coalesce(auth.jwt() -> 'app_metadata' ->> 'editor', '')) = 'Hamza'
      )
    )
    or (
      editor = 'Nabeel'
      and (
        (select lower(coalesce(auth.jwt() ->> 'email', ''))) in ('nabeel@codesquad.ai', 'nabeel@codesquad.com')
        or (select coalesce(auth.jwt() -> 'app_metadata' ->> 'editor', '')) = 'Nabeel'
      )
    )
  )
)
with check (
  (select coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false)) = false
  and (
    (select lower(coalesce(auth.jwt() ->> 'email', ''))) in ('management@codesquad.ai', 'management@codesquad.com')
    or (select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '')) in ('management', 'admin')
    or (
      editor = 'Hamza'
      and (
        (select lower(coalesce(auth.jwt() ->> 'email', ''))) in ('hamza@codesquad.ai', 'hamza@codesquad.com')
        or (select coalesce(auth.jwt() -> 'app_metadata' ->> 'editor', '')) = 'Hamza'
      )
    )
    or (
      editor = 'Nabeel'
      and (
        (select lower(coalesce(auth.jwt() ->> 'email', ''))) in ('nabeel@codesquad.ai', 'nabeel@codesquad.com')
        or (select coalesce(auth.jwt() -> 'app_metadata' ->> 'editor', '')) = 'Nabeel'
      )
    )
  )
);

drop policy if exists "Authenticated users can delete videos" on public.videos;
create policy "Authenticated users can delete videos"
on public.videos for delete
to authenticated
using (
  (select coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false)) = false
  and (
    (select lower(coalesce(auth.jwt() ->> 'email', ''))) in ('management@codesquad.ai', 'management@codesquad.com')
    or (select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '')) in ('management', 'admin')
    or (
      editor = 'Hamza'
      and (
        (select lower(coalesce(auth.jwt() ->> 'email', ''))) in ('hamza@codesquad.ai', 'hamza@codesquad.com')
        or (select coalesce(auth.jwt() -> 'app_metadata' ->> 'editor', '')) = 'Hamza'
      )
    )
    or (
      editor = 'Nabeel'
      and (
        (select lower(coalesce(auth.jwt() ->> 'email', ''))) in ('nabeel@codesquad.ai', 'nabeel@codesquad.com')
        or (select coalesce(auth.jwt() -> 'app_metadata' ->> 'editor', '')) = 'Nabeel'
      )
    )
  )
);
