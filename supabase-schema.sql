-- Run this in Supabase Dashboard > SQL Editor.
-- Public visitors can read published portfolio items.
-- Only authenticated users with the configured admin email can insert/update/delete.

create extension if not exists pgcrypto;

create table if not exists public.artworks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null check (category in ('Painting','Drawing','Sculpture','Mixed Media','Other')),
  year integer,
  medium text,
  dimensions text,
  description text,
  image_url text not null,
  storage_path text not null,
  created_at timestamptz not null default now()
);

alter table public.artworks enable row level security;

drop policy if exists "Public can read artworks" on public.artworks;
create policy "Public can read artworks"
on public.artworks for select
to anon, authenticated
using (true);

-- Replace this email with the exact email address used for your admin account.
-- Keep it consistent with the account you create in Supabase Authentication.
drop policy if exists "Portfolio admin can insert artworks" on public.artworks;
create policy "Portfolio admin can insert artworks"
on public.artworks for insert
to authenticated
with check ((select auth.jwt() ->> 'email') = 'YOUR_ADMIN_EMAIL');

drop policy if exists "Portfolio admin can update artworks" on public.artworks;
create policy "Portfolio admin can update artworks"
on public.artworks for update
to authenticated
using ((select auth.jwt() ->> 'email') = 'YOUR_ADMIN_EMAIL')
with check ((select auth.jwt() ->> 'email') = 'YOUR_ADMIN_EMAIL');

drop policy if exists "Portfolio admin can delete artworks" on public.artworks;
create policy "Portfolio admin can delete artworks"
on public.artworks for delete
to authenticated
using ((select auth.jwt() ->> 'email') = 'YOUR_ADMIN_EMAIL');

-- Create a Storage bucket named exactly: artworks
-- Set it to PUBLIC so portfolio images can be displayed to visitors.
-- The policies below restrict uploads/deletes to your admin email.
insert into storage.buckets (id, name, public)
values ('artworks', 'artworks', true)
on conflict (id) do update set public = true;

drop policy if exists "Public can view portfolio images" on storage.objects;
create policy "Public can view portfolio images"
on storage.objects for select
to anon, authenticated
using (bucket_id = 'artworks');

drop policy if exists "Portfolio admin can upload images" on storage.objects;
create policy "Portfolio admin can upload images"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'artworks'
  and (select auth.jwt() ->> 'email') = 'YOUR_ADMIN_EMAIL'
);

drop policy if exists "Portfolio admin can delete images" on storage.objects;
create policy "Portfolio admin can delete images"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'artworks'
  and (select auth.jwt() ->> 'email') = 'YOUR_ADMIN_EMAIL'
);
