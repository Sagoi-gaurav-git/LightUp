-- LIGHTUP initial Supabase schema
-- Apply in Supabase Dashboard > SQL Editor. Keep all authorization in RLS.

create extension if not exists pgcrypto;

create type public.app_role as enum ('user', 'admin');
create type public.report_status as enum ('pending', 'approved', 'rejected');
create type public.report_category as enum ('streetlight_out', 'poor_lighting', 'blocked_path', 'other');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  role public.app_role not null default 'user',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category public.report_category not null,
  description text not null default '' check (char_length(description) <= 1000),
  latitude double precision not null check (latitude between -90 and 90),
  longitude double precision not null check (longitude between -180 and 180),
  image_path text,
  status public.report_status not null default 'pending',
  ai_analysis jsonb,
  moderator_note text check (char_length(moderator_note) <= 1000),
  verified_by uuid references auth.users(id),
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index reports_status_created_idx on public.reports(status, created_at desc);
create index reports_user_created_idx on public.reports(user_id, created_at desc);
create index reports_location_idx on public.reports(latitude, longitude);

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at before update on public.profiles
for each row execute function public.set_updated_at();
create trigger reports_set_updated_at before update on public.reports
for each row execute function public.set_updated_at();

-- Create a profile on signup. Role always defaults to user; metadata cannot assign admin.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1)));
  return new;
end;
$$;

create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

-- Safe helper for admin checks; callers cannot change their own role.
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'admin'::public.app_role
  );
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

alter table public.profiles enable row level security;
alter table public.reports enable row level security;

revoke all on table public.profiles from anon, authenticated;
revoke all on table public.reports from anon, authenticated;
grant select on table public.profiles to authenticated;
grant update (display_name, avatar_url) on table public.profiles to authenticated;
grant select on table public.reports to authenticated;
revoke insert on table public.reports from authenticated;
grant insert (user_id, category, description, latitude, longitude, image_path) on table public.reports to authenticated;
grant select on table public.reports to anon;
grant update on table public.reports to authenticated;

create policy "Users read their own profile" on public.profiles
for select to authenticated using ((select auth.uid()) = id);
create policy "Admins read all profiles" on public.profiles
for select to authenticated using ((select public.is_admin()));
create policy "Users update safe profile fields" on public.profiles
for update to authenticated using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

create policy "Anyone reads approved reports" on public.reports
for select to anon, authenticated using (status = 'approved');
create policy "Users read own reports" on public.reports
for select to authenticated using ((select auth.uid()) = user_id);
create policy "Admins read all reports" on public.reports
for select to authenticated using ((select public.is_admin()));
create policy "Signed in users submit pending reports" on public.reports
for insert to authenticated with check (
  (select auth.uid()) = user_id and status = 'pending' and verified_by is null and verified_at is null
);
create policy "Admins moderate reports" on public.reports
for update to authenticated using ((select public.is_admin()))
with check ((select public.is_admin()));

-- Private bucket: report photos are never publicly enumerable. Use signed URLs when needed.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('report-images', 'report-images', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "Users upload report images into own folder" on storage.objects
for insert to authenticated with check (
  bucket_id = 'report-images' and (storage.foldername(name))[1] = (select auth.uid())::text
);
create policy "Users read own report images" on storage.objects
for select to authenticated using (
  bucket_id = 'report-images' and (storage.foldername(name))[1] = (select auth.uid())::text
);
create policy "Admins read report images" on storage.objects
for select to authenticated using (bucket_id = 'report-images' and (select public.is_admin()));

-- No client policy can assign admin privileges. Promote an admin manually in SQL Editor:
-- update public.profiles set role = 'admin' where id = '<AUTH_USER_UUID>';
