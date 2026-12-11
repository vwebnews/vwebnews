-- VWEB NEWS - Optional Supabase (PostgreSQL) Schema for Production Deployment
-- Run this SQL inside your Supabase SQL Editor when migrating from local JSON storage.

create table if not exists app_data (
  id text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

alter table app_data enable row level security;

create table if not exists categories (
  id text primary key,
  name text not null,
  slug text unique not null,
  description text default '',
  "order" int default 1,
  show_in_nav boolean default true
);

create table if not exists articles (
  id text primary key,
  title text not null,
  slug text unique not null,
  category text not null references categories(slug) on update cascade,
  sub_category text default '',
  tags text[] default '{}',
  excerpt text default '',
  content text not null,
  featured_image text default '',
  author text not null,
  is_breaking boolean default false,
  is_featured boolean default false,
  status text default 'published' check (status in ('draft', 'published')),
  views bigint default 0,
  seo_title text default '',
  seo_description text default '',
  published_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists videos (
  id text primary key,
  title text not null,
  slug text unique not null,
  video_url text not null,
  video_type text default 'youtube' check (video_type in ('youtube', 'mp4')),
  thumbnail_url text default '',
  category text not null,
  description text default '',
  is_featured boolean default false,
  status text default 'published' check (status in ('draft', 'published')),
  views bigint default 0,
  published_at timestamptz default now()
);

create table if not exists comments (
  id text primary key,
  article_id text not null references articles(id) on delete cascade,
  name text not null,
  email text default '',
  content text not null,
  status text default 'approved' check (status in ('approved', 'pending')),
  created_at timestamptz default now()
);

create table if not exists site_config (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz default now()
);
