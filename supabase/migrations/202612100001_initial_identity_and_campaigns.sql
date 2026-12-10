-- Initial Supabase schema: identity and campaign foundation.
-- Apply with Supabase CLI migrations; never edit an applied migration.

create extension if not exists pgcrypto with schema extensions;

create type public.campaign_status as enum ('draft', 'active', 'archived');
create type public.campaign_member_role as enum ('master', 'player');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 80),
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.campaigns (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete restrict,
  name text not null check (char_length(name) between 1 and 120),
  description text not null default '',
  status public.campaign_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.campaign_members (
  campaign_id uuid not null references public.campaigns (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role public.campaign_member_role not null,
  joined_at timestamptz not null default now(),
  primary key (campaign_id, user_id)
);

create index campaigns_owner_id_idx on public.campaigns (owner_id);
create index campaign_members_user_id_idx on public.campaign_members (user_id);

comment on table public.profiles is
  'Public-facing profile data. Authentication credentials remain in auth.users.';
comment on table public.campaigns is
  'A persistent RPG campaign; narrative content is intentionally not modeled here.';
comment on table public.campaign_members is
  'Users participating in a campaign and their campaign-scoped role.';

-- Keep updated_at consistent for writes performed through any trusted path.
create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create trigger campaigns_set_updated_at
before update on public.campaigns
for each row execute function public.set_updated_at();

-- Create a profile for every new Auth user. Metadata is untrusted input:
-- it is length-limited and used only for a display label.
create function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  candidate_name text;
begin
  candidate_name := coalesce(
    nullif(btrim(new.raw_user_meta_data ->> 'display_name'), ''),
    nullif(btrim(new.raw_user_meta_data ->> 'full_name'), ''),
    nullif(btrim(new.raw_user_meta_data ->> 'name'), ''),
    split_part(coalesce(new.email, 'jogador'), '@', 1)
  );

  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    left(candidate_name, 80),
    nullif(new.raw_user_meta_data ->> 'avatar_url', '')
  );

  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_auth_user();

-- The campaign creator is automatically its first master.
create function public.add_campaign_owner_as_master()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.campaign_members (campaign_id, user_id, role)
  values (new.id, new.owner_id, 'master');

  return new;
end;
$$;

create trigger campaigns_add_owner_as_master
after insert on public.campaigns
for each row execute function public.add_campaign_owner_as_master();

alter table public.profiles enable row level security;
alter table public.campaigns enable row level security;
alter table public.campaign_members enable row level security;

-- Keep authorization helpers outside exposed API schemas. These predicates
-- avoid recursive RLS evaluation while deriving access from the current user.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;
create function private.is_campaign_member(target_campaign_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.campaign_members as member
    where member.campaign_id = target_campaign_id
      and member.user_id = (select auth.uid())
  );
$$;

create function private.is_campaign_master(target_campaign_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.campaign_members as member
    where member.campaign_id = target_campaign_id
      and member.user_id = (select auth.uid())
      and member.role = 'master'
  );
$$;

create function private.is_campaign_owner(target_campaign_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.campaigns as campaign
    where campaign.id = target_campaign_id
      and campaign.owner_id = (select auth.uid())
  );
$$;

revoke all on function private.is_campaign_member(uuid) from public;
revoke all on function private.is_campaign_master(uuid) from public;
revoke all on function private.is_campaign_owner(uuid) from public;
grant execute on function private.is_campaign_member(uuid) to authenticated;
grant execute on function private.is_campaign_master(uuid) to authenticated;
grant execute on function private.is_campaign_owner(uuid) to authenticated;

-- Profiles expose only display identity, never email or Auth credentials.
create policy "Authenticated users can read profiles"
on public.profiles
for select
to authenticated
using (true);

create policy "Users can update their own profile"
on public.profiles
for update
to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

create policy "Users can read campaigns they belong to"
on public.campaigns
for select
to authenticated
using (private.is_campaign_member(id));

create policy "Authenticated users can create campaigns"
on public.campaigns
for insert
to authenticated
with check (owner_id = (select auth.uid()));

create policy "Campaign owners can update their campaigns"
on public.campaigns
for update
to authenticated
using (owner_id = (select auth.uid()))
with check (owner_id = (select auth.uid()));

create policy "Campaign owners can delete their campaigns"
on public.campaigns
for delete
to authenticated
using (owner_id = (select auth.uid()));

create policy "Members can read fellow campaign memberships"
on public.campaign_members
for select
to authenticated
using (private.is_campaign_member(campaign_id));

-- A master can add players. Only the campaign owner can appoint another master.
create policy "Masters can add campaign members"
on public.campaign_members
for insert
to authenticated
with check (
  (role = 'player' and private.is_campaign_master(campaign_id))
  or
  (role = 'master' and private.is_campaign_owner(campaign_id))
);

-- Masters can remove players; only the owner can remove another master.
-- The campaign owner cannot remove their own owner membership.
create policy "Masters can remove campaign members"
on public.campaign_members
for delete
to authenticated
using (
  user_id <> (
    select campaign.owner_id
    from public.campaigns as campaign
    where campaign.id = campaign_members.campaign_id
  )
  and (
    (role = 'player' and private.is_campaign_master(campaign_id))
    or
    (role = 'master' and private.is_campaign_owner(campaign_id))
  )
);

-- No client-side UPDATE policy is provided for memberships. Role changes must
-- go through a reviewed server-side operation in a later migration.

-- Explicit Data API privileges: new Supabase projects no longer expose
-- newly-created public tables through automatic default grants.
grant select on table public.profiles to authenticated;
grant update (display_name, avatar_url) on table public.profiles to authenticated;

grant select, insert, update, delete on table public.campaigns to authenticated;
grant select, insert, delete on table public.campaign_members to authenticated;
