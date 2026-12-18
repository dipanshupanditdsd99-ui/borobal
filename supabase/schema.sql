-- ==========================================================================
--  BOROBAL — memories wall schema (Supabase)
--  Run this ONCE in:  Supabase Dashboard > SQL Editor > New query > Run
-- ==========================================================================

-- 1. the table that holds one row per memory
create table if not exists public.memories (
  id          text primary key,
  file        text not null,            -- public URL of the uploaded file
  type        text not null default 'image',
  mime        text default '',
  original    text default '',
  caption     text default '',
  author      text default '',
  member      text default '',
  moment      text default '',          -- exact timeline date, e.g. "February 2021"
  date_label  text default '',          -- YYYY-MM, used for ordering
  size        bigint default 0,
  uploaded_at timestamptz default now()
);

-- 2. let anyone read the wall
alter table public.memories enable row level security;

drop policy if exists "memories read" on public.memories;
create policy "memories read"
  on public.memories for select
  to anon, authenticated
  using (true);

-- 3. let anyone add a memory (no login needed)
drop policy if exists "memories insert" on public.memories;
create policy "memories insert"
  on public.memories for insert
  to anon, authenticated
  with check (true);

-- 4. the public storage bucket the files land in
insert into storage.buckets (id, name, public)
values ('memories', 'memories', true)
on conflict (id) do update set public = true;

-- 5. anyone can read files from the bucket
drop policy if exists "memories storage read" on storage.objects;
create policy "memories storage read"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'memories');

-- 6. anyone can upload into the bucket
drop policy if exists "memories storage insert" on storage.objects;
create policy "memories storage insert"
  on storage.objects for insert
  to anon, authenticated
  with check (bucket_id = 'memories');
