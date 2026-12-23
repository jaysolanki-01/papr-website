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
