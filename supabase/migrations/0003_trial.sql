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
