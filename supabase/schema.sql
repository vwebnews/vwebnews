-- VWEB NEWS production schema.
-- Run in the Supabase SQL Editor. Admin writes go through the Next.js server,
-- which validates Supabase Auth users before using the server-only service key.

create extension if not exists pgcrypto;

create table if not exists public.app_data (
  id text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.categories (
  id text primary key,
  name text not null,
  slug text unique not null,
  description text not null default '',
  "order" integer not null default 1,
  show_in_nav boolean not null default true
);

create table if not exists public.articles (
  id text primary key,
  title text not null,
  slug text unique not null,
  summary text not null default '',
  excerpt text not null default '',
  content text not null default '',
  category text not null,
  image_url text not null default '',
  featured_image text not null default '',
  author text not null default 'VWEB Desk',
  is_breaking boolean not null default false,
  is_featured boolean not null default false,
  views bigint not null default 0 check (views >= 0),
  status text not null default 'published' check (status in ('draft', 'published')),
  sub_category text not null default '',
  tags text[] not null default '{}',
  seo_title text not null default '',
  seo_description text not null default '',
  scheduled_at timestamptz,
  created_at timestamptz not null default now(),
  published_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Backfill-compatible additions for projects that previously ran the original
-- JSON-backed schema.sql with excerpt/featured_image column names.
alter table public.articles
  add column if not exists summary text not null default '',
  add column if not exists excerpt text not null default '',
  add column if not exists image_url text not null default '',
  add column if not exists featured_image text not null default '',
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists scheduled_at timestamptz;
do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'articles' and column_name = 'excerpt'
  ) then
    execute 'update public.articles set summary = excerpt where summary = '''' and excerpt is not null';
  end if;
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'articles' and column_name = 'featured_image'
  ) then
    execute 'update public.articles set image_url = featured_image where image_url = '''' and featured_image is not null';
  end if;
end $$;

create index if not exists articles_public_feed_idx
  on public.articles (published_at desc)
  where status = 'published';
create index if not exists articles_category_feed_idx
  on public.articles (category, published_at desc)
  where status = 'published';
create index if not exists articles_most_read_idx
  on public.articles (views desc)
  where status = 'published';

create table if not exists public.videos (
  id text primary key,
  title text not null,
  youtube_url text not null,
  video_url text not null default '',
  category text not null,
  is_featured boolean not null default false,
  status text not null default 'published' check (status in ('draft', 'published')),
  slug text unique not null,
  video_type text not null default 'youtube' check (video_type in ('youtube', 'mp4')),
  thumbnail_url text not null default '',
  description text not null default '',
  views bigint not null default 0 check (views >= 0),
  created_at timestamptz not null default now(),
  published_at timestamptz not null default now()
);

alter table public.videos
  add column if not exists youtube_url text not null default '',
  add column if not exists video_url text not null default '',
  add column if not exists created_at timestamptz not null default now();
do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'videos' and column_name = 'video_url'
  ) then
    execute 'update public.videos set youtube_url = video_url where youtube_url = '''' and video_url is not null';
  end if;
end $$;

create index if not exists videos_public_feed_idx
  on public.videos (published_at desc)
  where status = 'published';

create table if not exists public.ad_slots (
  slot_name text primary key,
  ad_code text not null default '',
  is_active boolean not null default false
);

create table if not exists public.newsroom_migrations (
  migration_key text primary key,
  completed_at timestamptz not null default now()
);

alter table public.app_data enable row level security;
alter table public.categories enable row level security;
alter table public.articles enable row level security;
alter table public.videos enable row level security;
alter table public.ad_slots enable row level security;
alter table public.newsroom_migrations enable row level security;

grant select on public.categories, public.articles, public.videos, public.ad_slots
  to anon, authenticated;
grant all on public.app_data, public.categories, public.articles, public.videos,
  public.ad_slots, public.newsroom_migrations to service_role;

drop policy if exists "Public can read navigation categories" on public.categories;
create policy "Public can read navigation categories"
  on public.categories for select to anon, authenticated using (true);

drop policy if exists "Public can read published articles" on public.articles;
create policy "Public can read published articles"
  on public.articles for select to anon, authenticated
  using (status = 'published' and (scheduled_at is null or scheduled_at <= now()));

drop policy if exists "Public can read published videos" on public.videos;
create policy "Public can read published videos"
  on public.videos for select to anon, authenticated using (status = 'published');

drop policy if exists "Public can read active ad slots" on public.ad_slots;
create policy "Public can read active ad slots"
  on public.ad_slots for select to anon, authenticated using (is_active = true);

-- Create a public-read bucket; uploads are performed by an authenticated,
-- admin-checked server route. Do not expose the service-role key to browsers.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'news-images',
  'news-images',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can read news images" on storage.objects;
create policy "Public can read news images"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'news-images');

drop policy if exists "Admins can manage news images" on storage.objects;
create policy "Admins can manage news images"
  on storage.objects for all to authenticated
  using (
    bucket_id = 'news-images'
    and (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  )
  with check (
    bucket_id = 'news-images'
    and (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

create or replace function public.increment_article_views(article_slug text)
returns bigint
language sql
security definer
set search_path = public
as $$
  update public.articles
  set views = views + 1
  where slug = article_slug
    and status = 'published'
    and (scheduled_at is null or scheduled_at <= now())
  returning views;
$$;

revoke all on function public.increment_article_views(text) from public;
grant execute on function public.increment_article_views(text) to service_role;
