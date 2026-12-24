-- Papr: "Continue with Google / Microsoft / Claude". Run after 0003_trial.sql (safe to run more than once, and safe to re-run after an update).
--
-- Users who sign in with a provider arrive with a verified email and no website metadata, so the trial trigger
-- from 0003 (which only reacts to website sign-ups) skips them. This function lets a freshly created
-- Google, Microsoft (azure) or Claude (custom OIDC provider named "claude") user start their own trial, exactly once, under the same one-trial-per-person and per-company rules.
-- It does nothing for anyone who already has a workspace, who did not sign up with one of those providers, or whose
-- account is older than 30 minutes, so existing invoicing-app users are never touched.

create or replace function public.start_trial_for_current_user() returns text
language plpgsql security definer set search_path = public as $$
declare
  u auth.users%rowtype;
  eligible boolean := true;
  e text;
  d text;
begin
  select * into u from auth.users where id = auth.uid();
  if not found then return 'no_user'; end if;
  if exists (select 1 from workspaces where owner_id = u.id) then return 'exists'; end if;
  if u.email_confirmed_at is null then return 'unverified'; end if;
  if coalesce(u.raw_app_meta_data ->> 'provider', '') not in ('google', 'azure', 'custom:claude') then return 'not_social'; end if;
  if u.created_at < now() - interval '30 minutes' then return 'not_new'; end if;

  e := normalize_email(u.email);
  d := lower(split_part(u.email, '@', 2));

  begin
    insert into trial_claims (kind, key, user_id) values ('email', e, u.id);
  exception when unique_violation then eligible := false;
  end;
  if eligible and not exists (select 1 from free_email_domains where domain = d) then
    begin
      insert into trial_claims (kind, key, user_id) values ('domain', d, u.id);
    exception when unique_violation then eligible := false;
    end;
  end if;

  insert into workspaces (owner_id, company_name, full_name, phone, trial_eligible, trial_started_at, trial_ends_at)
  values (
    u.id,
    'My business',
    coalesce(nullif(u.raw_user_meta_data ->> 'full_name', ''), u.raw_user_meta_data ->> 'name'),
    null,
    eligible,
    case when eligible then now() end,
    case when eligible then now() + interval '7 days' end
  ) on conflict (owner_id) do nothing;

  insert into registration_enquiries (full_name, email, company, phone)
  values (coalesce(nullif(u.raw_user_meta_data ->> 'full_name', ''), u.raw_user_meta_data ->> 'name', ''), u.email, null, null);

  return case when eligible then 'started' else 'not_eligible' end;
end $$;

revoke all on function public.start_trial_for_current_user() from public, anon;
grant execute on function public.start_trial_for_current_user() to authenticated;
