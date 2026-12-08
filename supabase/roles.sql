-- Roles and access rules for both systems. Run AFTER schema.sql and acceptance.sql. Safe to run more than once.
--   admin     everything, manages users, can add/delete links
--   engineer  reads everything, edits links (PKG details, acceptance items, photos)
--   viewer    read only
--   pending   new account waiting for an admin to approve it (sees nothing)

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  role text not null default 'pending' check (role in ('pending','viewer','engineer','admin')),
  created_at timestamptz default now()
);
alter table public.profiles enable row level security;

create or replace function public.my_role() returns text
  language sql stable security definer set search_path = public as
  $$ select role from public.profiles where id = auth.uid() $$;
create or replace function public.is_admin() returns boolean
  language sql stable security definer set search_path = public as
  $$ select coalesce(public.my_role() = 'admin', false) $$;
create or replace function public.can_edit() returns boolean
  language sql stable security definer set search_path = public as
  $$ select coalesce(public.my_role() in ('admin','engineer'), false) $$;
create or replace function public.can_read() returns boolean
  language sql stable security definer set search_path = public as
  $$ select coalesce(public.my_role() in ('admin','engineer','viewer'), false) $$;

-- every new account gets a profile; the very first one becomes admin, the rest wait for approval
create or replace function public.handle_new_user() returns trigger
  language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, role)
  values (new.id, new.email,
    case when exists (select 1 from public.profiles where role = 'admin') then 'pending' else 'admin' end)
  on conflict (id) do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- accounts that already exist: engineers, and the oldest one becomes admin
insert into public.profiles (id, email, role)
  select u.id, u.email, 'engineer' from auth.users u on conflict (id) do nothing;
update public.profiles set role = 'admin'
  where id = (select u.id from auth.users u order by u.created_at limit 1)
    and not exists (select 1 from public.profiles where role = 'admin');

-- profiles: everyone reads their own row, admins read and change all
drop policy if exists "profiles read" on public.profiles;
drop policy if exists "profiles admin update" on public.profiles;
drop policy if exists "profiles admin delete" on public.profiles;
create policy "profiles read" on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_admin());
create policy "profiles admin update" on public.profiles for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "profiles admin delete" on public.profiles for delete to authenticated
  using (public.is_admin() and id <> auth.uid());

-- PKG links
drop policy if exists "signed-in read" on public.links;
drop policy if exists "signed-in write" on public.links;
drop policy if exists "links read" on public.links;
drop policy if exists "links update" on public.links;
drop policy if exists "links insert" on public.links;
drop policy if exists "links delete" on public.links;
create policy "links read"   on public.links for select to authenticated using (public.can_read());
create policy "links update" on public.links for update to authenticated using (public.can_edit()) with check (public.can_edit());
create policy "links insert" on public.links for insert to authenticated with check (public.is_admin());
create policy "links delete" on public.links for delete to authenticated using (public.is_admin());

-- Link Acceptance & Clearance
drop policy if exists "signed-in all" on public.acceptance;
drop policy if exists "acceptance read" on public.acceptance;
drop policy if exists "acceptance insert" on public.acceptance;
drop policy if exists "acceptance update" on public.acceptance;
drop policy if exists "acceptance delete" on public.acceptance;
create policy "acceptance read"   on public.acceptance for select to authenticated using (public.can_read());
create policy "acceptance insert" on public.acceptance for insert to authenticated with check (public.can_edit());
create policy "acceptance update" on public.acceptance for update to authenticated using (public.can_edit()) with check (public.can_edit());
create policy "acceptance delete" on public.acceptance for delete to authenticated using (public.is_admin());

-- photos bucket
drop policy if exists "photos signed-in read" on storage.objects;
drop policy if exists "photos signed-in write" on storage.objects;
drop policy if exists "photos signed-in delete" on storage.objects;
drop policy if exists "photos read" on storage.objects;
drop policy if exists "photos write" on storage.objects;
drop policy if exists "photos delete" on storage.objects;
create policy "photos read"   on storage.objects for select to authenticated using (bucket_id = 'photos' and public.can_read());
create policy "photos write"  on storage.objects for insert to authenticated with check (bucket_id = 'photos' and public.can_edit());
create policy "photos delete" on storage.objects for delete to authenticated using (bucket_id = 'photos' and public.can_edit());
