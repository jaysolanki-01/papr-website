-- Papr website: run once in the Supabase SQL editor (Papr project). Combines 0001, 0002, 0003 in order.

-- ===== 0001_content =====
-- Papr website content schema. Runs alongside the existing invoicing app in the same Supabase project.
-- Public visitors may read published content only. Writes require a website admin: an active
-- public.profiles row with role = 'super_admin' (the existing app's role; this file does NOT create or alter profiles).

create extension if not exists "pgcrypto";

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'super_admin' and coalesce(is_active, true));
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
alter table public.authors enable row level security;
alter table public.categories enable row level security;
alter table public.tags enable row level security;
alter table public.posts enable row level security;
alter table public.post_tags enable row level security;
alter table public.post_related enable row level security;
alter table public.faqs enable row level security;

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

-- ===== 0002_cms =====
-- Papr CMS (Phase 3). Run after 0001_content.sql.

-- FAQs are now stored as structured content (site_content key 'faqs').
drop table if exists public.faqs;

-- One row per editable content document (homepage copy, navigation, footer, FAQs, pricing, SEO...).
-- Shape of each document is validated in the app with Zod before it is written.
create table if not exists public.site_content (
  key text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null
);
alter table public.site_content enable row level security;
create policy "public read" on public.site_content for select using (true);
create policy "admin write" on public.site_content for all using (public.is_admin()) with check (public.is_admin());

-- Sign-up interest recorded before/while registration opens. Public inserts are added in Phase 4.
create table if not exists public.registration_enquiries (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  company text,
  phone text,
  status text not null default 'new' check (status in ('new', 'contacted', 'closed')),
  created_at timestamptz not null default now()
);
alter table public.registration_enquiries enable row level security;
create policy "admin all" on public.registration_enquiries for all using (public.is_admin()) with check (public.is_admin());

-- Media library bucket: public read, admin-only writes, images up to 5 MB.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'])
on conflict (id) do nothing;

create policy "media public read" on storage.objects for select using (bucket_id = 'media');
create policy "media admin insert" on storage.objects for insert with check (bucket_id = 'media' and public.is_admin());
create policy "media admin update" on storage.objects for update using (bucket_id = 'media' and public.is_admin());
create policy "media admin delete" on storage.objects for delete using (bucket_id = 'media' and public.is_admin());

-- ===== 0003_trial =====
-- Papr registration and trial (Phase 4). Run after 0002_cms.sql.
-- IMPORTANT: keep "Confirm email" ENABLED in Supabase Auth settings. The trial starts when the email is verified.

create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references auth.users(id) on delete cascade,
  company_name text not null,
  full_name text,
  phone text,
  trial_eligible boolean not null,
  trial_started_at timestamptz,
  trial_ends_at timestamptz,
  subscription_status text not null default 'none' check (subscription_status in ('none', 'active', 'past_due', 'cancelled')),
  created_at timestamptz not null default now(),
  constraint trial_dates_consistent check (trial_eligible = (trial_started_at is not null and trial_ends_at is not null))
);
alter table public.workspaces enable row level security;
-- Users can read their own workspace. Nobody but the trigger below can create or change one,
-- so a user can never extend their own trial.
create policy "owner read" on public.workspaces for select using (owner_id = auth.uid());
create policy "admin read" on public.workspaces for select using (public.is_admin());

-- One trial per person and per company domain. Written only by the verification trigger.
create table if not exists public.trial_claims (
  kind text not null check (kind in ('email', 'domain')),
  key text not null,
  user_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  primary key (kind, key)
);
alter table public.trial_claims enable row level security;

create table if not exists public.free_email_domains (domain text primary key);
alter table public.free_email_domains enable row level security;
insert into public.free_email_domains values
  ('gmail.com'), ('googlemail.com'), ('yahoo.com'), ('yahoo.in'), ('ymail.com'), ('outlook.com'), ('hotmail.com'),
  ('live.com'), ('icloud.com'), ('me.com'), ('proton.me'), ('protonmail.com'), ('rediffmail.com'), ('aol.com')
on conflict do nothing;

create table if not exists public.signup_attempts (
  id bigint generated always as identity primary key,
  ip_hash text not null,
  created_at timestamptz not null default now()
);
create index if not exists signup_attempts_idx on public.signup_attempts (ip_hash, created_at);
alter table public.signup_attempts enable row level security;

-- Same mailbox, different spelling: a.b+x@gmail.com == ab@gmail.com
create or replace function public.normalize_email(addr text) returns text
language plpgsql immutable as $$
declare local_part text := lower(split_part(addr, '@', 1)); dom text := lower(split_part(addr, '@', 2));
begin
  if dom = 'googlemail.com' then dom := 'gmail.com'; end if;
  local_part := split_part(local_part, '+', 1);
  if dom = 'gmail.com' then local_part := replace(local_part, '.', ''); end if;
  return local_part || '@' || dom;
end $$;

-- Allows at most 5 sign-up attempts per hour per hashed IP. Called by the app before sign-up.
create or replace function public.register_signup_attempt(p_ip_hash text) returns boolean
language plpgsql security definer set search_path = public as $$
declare recent int;
begin
  delete from signup_attempts where created_at < now() - interval '1 day';
  select count(*) into recent from signup_attempts where ip_hash = p_ip_hash and created_at > now() - interval '1 hour';
  if recent >= 5 then return false; end if;
  insert into signup_attempts (ip_hash) values (p_ip_hash);
  return true;
end $$;
grant execute on function public.register_signup_attempt(text) to anon, authenticated;

-- Only sign-ups made through the Papr website are touched (they carry signup_source in their metadata).
-- Users created by the invoicing app itself are ignored, so they never get a trial or an enquiry row.
-- Record every website registration for the admin "Registration enquiries" list.
create or replace function public.on_user_created() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if coalesce(new.raw_user_meta_data ->> 'signup_source', '') <> 'papr-website' then return new; end if;
  insert into registration_enquiries (full_name, email, company, phone)
  values (coalesce(new.raw_user_meta_data ->> 'full_name', ''), new.email, new.raw_user_meta_data ->> 'company', nullif(new.raw_user_meta_data ->> 'phone', ''));
  return new;
end $$;
drop trigger if exists on_user_created on auth.users;
create trigger on_user_created after insert on auth.users for each row execute function public.on_user_created();

-- Starts the 7-day trial the moment the email is verified (never earlier).
create or replace function public.on_email_verified() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  eligible boolean := true;
  e text := normalize_email(new.email);
  d text := lower(split_part(new.email, '@', 2));
begin
  if coalesce(new.raw_user_meta_data ->> 'signup_source', '') <> 'papr-website' then return new; end if;
  if new.email_confirmed_at is null then return new; end if;
  if tg_op = 'UPDATE' and old.email_confirmed_at is not null then return new; end if;

  begin
    insert into trial_claims (kind, key, user_id) values ('email', e, new.id);
  exception when unique_violation then eligible := false;
  end;
  if eligible and not exists (select 1 from free_email_domains where domain = d) then
    begin
      insert into trial_claims (kind, key, user_id) values ('domain', d, new.id);
    exception when unique_violation then eligible := false;
    end;
  end if;

  insert into workspaces (owner_id, company_name, full_name, phone, trial_eligible, trial_started_at, trial_ends_at)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data ->> 'company', ''), 'My business'),
    new.raw_user_meta_data ->> 'full_name',
    nullif(new.raw_user_meta_data ->> 'phone', ''),
    eligible,
    case when eligible then now() end,
    case when eligible then now() + interval '7 days' end
  ) on conflict (owner_id) do nothing;
  return new;
end $$;
drop trigger if exists on_email_verified on auth.users;
create trigger on_email_verified after insert or update of email_confirmed_at on auth.users for each row execute function public.on_email_verified();
