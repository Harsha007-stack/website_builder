-- Run this in the Supabase SQL Editor; safe to re-run for schema updates.

create table if not exists public.collaborative_projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  title text not null default 'Untitled project',
  document jsonb not null default '{"html":"","css":"","js":"","fullHtml":""}'::jsonb
    check (jsonb_typeof(document) = 'object'),
  messages jsonb not null default '[]'::jsonb
    check (jsonb_typeof(messages) = 'array'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.project_members (
  project_id uuid not null references public.collaborative_projects (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null default 'editor' check (role in ('editor')),
  created_at timestamptz not null default now(),
  primary key (project_id, user_id)
);

create table if not exists public.project_invites (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.collaborative_projects (id) on delete cascade,
  created_by uuid not null default auth.uid() references auth.users (id) on delete cascade,
  email text,
  token uuid not null unique,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '7 days'),
  accepted_at timestamptz
);

alter table public.project_invites alter column email drop not null;
alter table public.collaborative_projects
  add column if not exists messages jsonb not null default '[]'::jsonb;

alter table public.collaborative_projects enable row level security;
alter table public.project_members enable row level security;
alter table public.project_invites enable row level security;

grant select, insert on public.collaborative_projects to authenticated;
grant update (title, document, messages, updated_at) on public.collaborative_projects to authenticated;
grant select on public.project_members to authenticated;
grant select, insert on public.project_invites to authenticated;

drop policy if exists "Project owners and members can read projects" on public.collaborative_projects;
create policy "Project owners and members can read projects"
  on public.collaborative_projects for select to authenticated
  using (
    owner_id = (select auth.uid())
    or exists (
      select 1 from public.project_members
      where project_id = collaborative_projects.id
        and user_id = (select auth.uid())
    )
  );

drop policy if exists "Users can create their own projects" on public.collaborative_projects;
create policy "Users can create their own projects"
  on public.collaborative_projects for insert to authenticated
  with check (owner_id = (select auth.uid()));

drop policy if exists "Project editors can update projects" on public.collaborative_projects;
create policy "Project editors can update projects"
  on public.collaborative_projects for update to authenticated
  using (
    owner_id = (select auth.uid())
    or exists (
      select 1 from public.project_members
      where project_id = collaborative_projects.id
        and user_id = (select auth.uid())
        and role = 'editor'
    )
  )
  with check (
    owner_id = (select auth.uid())
    or exists (
      select 1 from public.project_members
      where project_id = collaborative_projects.id
        and user_id = (select auth.uid())
        and role = 'editor'
    )
  );

drop policy if exists "Users can read their own memberships" on public.project_members;
create policy "Users can read their own memberships"
  on public.project_members for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "Owners can read project invites" on public.project_invites;
create policy "Owners can read project invites"
  on public.project_invites for select to authenticated
  using (
    created_by = (select auth.uid())
    or lower(email) = lower((select auth.jwt() ->> 'email'))
  );

drop policy if exists "Project owners can invite collaborators" on public.project_invites;
create policy "Project owners can invite collaborators"
  on public.project_invites for insert to authenticated
  with check (
    created_by = (select auth.uid())
    and exists (
      select 1 from public.collaborative_projects
      where id = project_id and owner_id = (select auth.uid())
    )
  );

create or replace function public.accept_project_invite(p_token uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  invited_project_id uuid;
begin
  if auth.uid() is null then
    raise exception 'You must be signed in to accept an invitation.';
  end if;

  select project_id
    into invited_project_id
    from public.project_invites
    where token = p_token
      and accepted_at is null
      and expires_at > now()
    for update;

  if invited_project_id is null then
    raise exception 'This invitation is invalid, expired, or already used.';
  end if;

  insert into public.project_members (project_id, user_id, role)
    values (invited_project_id, auth.uid(), 'editor')
    on conflict (project_id, user_id) do nothing;

  update public.project_invites
    set accepted_at = now()
    where token = p_token;

  return invited_project_id;
end;
$$;

revoke all on function public.accept_project_invite(uuid) from public;
grant execute on function public.accept_project_invite(uuid) to authenticated;

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'collaborative_projects'
  ) then
    alter publication supabase_realtime add table public.collaborative_projects;
  end if;
end;
$$;
