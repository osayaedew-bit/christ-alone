-- Christ Alone: minimal moderated submissions schema for Supabase
create extension if not exists pgcrypto;

create table if not exists public.prayer_requests (
  id uuid primary key default gen_random_uuid(),
  display_name text not null default 'Anonymous' check (char_length(display_name) <= 60),
  body text not null check (char_length(body) between 5 and 1200),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);

create table if not exists public.testimonies (
  id uuid primary key default gen_random_uuid(),
  display_name text not null default 'Anonymous' check (char_length(display_name) <= 60),
  title text not null default 'A testimony' check (char_length(title) <= 90),
  body text not null check (char_length(body) between 5 and 2000),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);

create table if not exists public.community_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_community_admin()
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.community_admins where user_id = auth.uid()); $$;

alter table public.prayer_requests enable row level security;
alter table public.testimonies enable row level security;
alter table public.community_admins enable row level security;

-- Anyone can submit; submissions remain pending until reviewed.
drop policy if exists "Anyone can submit prayer requests" on public.prayer_requests;
create policy "Anyone can submit prayer requests" on public.prayer_requests
for insert to anon, authenticated with check (status = 'pending');

drop policy if exists "Public can read approved prayer requests" on public.prayer_requests;
create policy "Public can read approved prayer requests" on public.prayer_requests
for select to anon, authenticated using (status = 'approved' or public.is_community_admin());

drop policy if exists "Admins can moderate prayer requests" on public.prayer_requests;
create policy "Admins can moderate prayer requests" on public.prayer_requests
for update to authenticated using (public.is_community_admin()) with check (public.is_community_admin());

drop policy if exists "Anyone can submit testimonies" on public.testimonies;
create policy "Anyone can submit testimonies" on public.testimonies
for insert to anon, authenticated with check (status = 'pending');

drop policy if exists "Public can read approved testimonies" on public.testimonies;
create policy "Public can read approved testimonies" on public.testimonies
for select to anon, authenticated using (status = 'approved' or public.is_community_admin());

drop policy if exists "Admins can moderate testimonies" on public.testimonies;
create policy "Admins can moderate testimonies" on public.testimonies
for update to authenticated using (public.is_community_admin()) with check (public.is_community_admin());

-- Admins can read the admin list; do not expose it to anonymous visitors.
drop policy if exists "Admins can read admin list" on public.community_admins;
create policy "Admins can read admin list" on public.community_admins
for select to authenticated using (public.is_community_admin());
