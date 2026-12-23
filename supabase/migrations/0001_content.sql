-- Papr content schema (Phase 2). Not applied automatically: review, then run against the chosen Supabase project.
-- Public visitors may read published content only. Writes require an admin (profiles.role = 'admin').

create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now()
);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

create table if not exists public.authors (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  bio text,
  avatar_url text
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  sort_order int not null default 0
);

create table if not exists public.tags (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique
);

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text,
  content_html text not null default '',
  featured_image_url text,
  featured_image_alt text,
  status text not null default 'draft' check (status in ('draft', 'scheduled', 'published')),
  published_at timestamptz,
  reading_time_minutes int,
  category_id uuid references public.categories(id) on delete set null,
  author_id uuid references public.authors(id) on delete set null,
  meta_title text,
  meta_description text,
  canonical_url text,
  og_title text,
  og_description text,
  og_image_url text,
  noindex boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- a scheduled or published post must have a publish time
  constraint posts_published_needs_date check (status = 'draft' or published_at is not null)
);
create index if not exists posts_live_idx on public.posts (published_at desc) where status in ('published', 'scheduled');

create table if not exists public.post_tags (
  post_id uuid not null references public.posts(id) on delete cascade,
  tag_id uuid not null references public.tags(id) on delete cascade,
  primary key (post_id, tag_id)
);

create table if not exists public.post_related (
  post_id uuid not null references public.posts(id) on delete cascade,
  related_post_id uuid not null references public.posts(id) on delete cascade,
  primary key (post_id, related_post_id),
  check (post_id <> related_post_id)
);

create table if not exists public.faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  sort_order int not null default 0,
  published boolean not null default true
);

create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
drop trigger if exists posts_touch on public.posts;
create trigger posts_touch before update on public.posts for each row execute function public.touch_updated_at();

-- Row level security
alter table public.profiles enable row level security;
alter table public.authors enable row level security;
alter table public.categories enable row level security;
alter table public.tags enable row level security;
alter table public.posts enable row level security;
alter table public.post_tags enable row level security;
alter table public.post_related enable row level security;
alter table public.faqs enable row level security;

create policy "own profile" on public.profiles for select using (id = auth.uid());

create policy "public read" on public.authors for select using (true);
create policy "public read" on public.categories for select using (true);
create policy "public read" on public.tags for select using (true);
create policy "public read live posts" on public.posts for select
  using (status in ('published', 'scheduled') and published_at <= now());
create policy "public read post_tags" on public.post_tags for select using (true);
create policy "public read post_related" on public.post_related for select using (true);
create policy "public read published faqs" on public.faqs for select using (published);

create policy "admin all" on public.authors for all using (public.is_admin()) with check (public.is_admin());
create policy "admin all" on public.categories for all using (public.is_admin()) with check (public.is_admin());
create policy "admin all" on public.tags for all using (public.is_admin()) with check (public.is_admin());
create policy "admin all" on public.posts for all using (public.is_admin()) with check (public.is_admin());
create policy "admin all" on public.post_tags for all using (public.is_admin()) with check (public.is_admin());
create policy "admin all" on public.post_related for all using (public.is_admin()) with check (public.is_admin());
create policy "admin all" on public.faqs for all using (public.is_admin()) with check (public.is_admin());

insert into public.categories (name, slug, sort_order) values
  ('Invoicing', 'invoicing', 1),
  ('Business Management', 'business-management', 2),
  ('Claude & AI', 'claude-ai', 3),
  ('Proposals', 'proposals', 4),
  ('GST & Finance', 'gst-finance', 5),
  ('Productivity', 'productivity', 6)
on conflict (slug) do nothing;
