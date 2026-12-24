# Registration, login and the 7-day trial

## Flow
1. `/signup` — full name, work email, password, company, optional phone, terms acceptance. Validated with Zod on the client (React Hook Form) **and** again on the server.
2. Supabase sends a verification email. `/signup/verify` explains this and offers a resend (60-second cooldown).
3. The email link goes to `/auth/callback`, which signs the user in and sends them to `/account`.
4. **The trial starts at that moment**, written by the database trigger `on_email_verified` (migration `0003_trial.sql`) — never by the browser or app code, so it can't be extended or started early. Users cannot write to `workspaces` at all.
5. `/account` shows the trial: days remaining and the exact expiry (IST). After expiry it shows "Your free trial has ended", the plans, and confirms nothing was deleted.
6. `/login`, `/forgot-password` → email link → `/reset-password`.

## What happens after the trial
`src/lib/trial.ts` is the single decision point (`accessState`, `canUsePaidFeatures`). When the customer workspace is built, gate paid features with it. No code in this project deletes customer data. **Subscription checkout/activation is not implemented** (no billing provider is connected); the account page says so rather than showing a fake button.

## Abuse prevention (reduces, does not eliminate)
- One trial per normalised email (`a.b+x@gmail.com` = `ab@gmail.com`; `googlemail.com` = `gmail.com`).
- One trial per company email domain (free providers such as gmail.com are exempt from the domain rule). A second colleague from the same domain gets an account but no new trial. Update `free_email_domains` if you want to allow/deny more domains.
- Disposable-email providers are refused at sign-up (`src/lib/validations/email-domains.ts`).
- 5 sign-up attempts per hour per hashed IP (`register_signup_attempt`).
- Determined people can still use many real mailboxes or domains. Consider phone verification or a payment-method check later if abuse appears.

## Supabase dashboard settings (required)
- **Authentication → Providers → Email:** keep **Confirm email ON** (the trial trigger relies on it). Set minimum password length to 10 and require lower/upper/digits to match the form.
- **URL configuration:** Site URL = your production URL; add `https://YOUR-DOMAIN/auth/callback` and `http://localhost:3000/auth/callback` to Redirect URLs.
- **Emails:** configure custom SMTP for production (the built-in sender is heavily rate-limited), and edit the templates to use the Papr name.
- Run `0003_trial.sql` after `0001` and `0002`.
- **Shared project:** the trial triggers act only on sign-ups that carry `signup_source = 'papr-website'` (set by the sign-up form). Users created by the invoicing app are ignored, so they never get a trial or an enquiry row.

## Legal pages
`/terms` and `/privacy` render text you enter under Admin → Site content. Until you publish real text they show "This document hasn't been published yet." Sign-up links to both, so publish them **before** opening registration.

## Continue with Google, Microsoft and Claude

The login and sign-up pages show provider buttons above the email form. Which ones appear is set by `NEXT_PUBLIC_AUTH_PROVIDERS` (default `google,microsoft`; add `claude` when it is ready). Only list a provider once it is switched on in Supabase. If one is listed but off, the button shows "<Provider> sign-in isn't switched on yet" instead of failing.

All providers share these parts:
- **Supabase → Authentication → URL Configuration:** the same Site URL and `/auth/callback` Redirect URLs as for email. If a provider sends people to the home page instead of /account, change the entry to `https://YOUR-DOMAIN/auth/callback**`.
- **Database:** run `supabase/migrations/0004_google_signin.sql` once in the SQL editor (re-run it if you ran an earlier copy: it now also covers Microsoft and Claude).
- **Trial:** these providers confirm the email, so there is no verification email. After the first sign-in, `/auth/callback` calls `start_trial_for_current_user()`, which starts the 7-day trial only for an account that is brand new (under 30 minutes old), came from Google, Microsoft or Claude, is verified, and has no workspace yet. One-trial-per-person and per-company-domain rules apply as for email sign-ups. Anyone else, including existing invoicing-app users, is left alone.

### Google
1. Google Cloud Console → APIs and Services → OAuth consent screen (app name, support email, your domain), then Credentials → Create OAuth client ID → Web application. Add Supabase's callback as an *Authorised redirect URI* (shown in Supabase under Authentication → Sign In / Providers → Google, like `https://<project-ref>.supabase.co/auth/v1/callback`).
2. Supabase → Authentication → Sign In / Providers → Google: switch on, paste Client ID and secret.

### Microsoft (Supabase calls it "Azure")
1. Microsoft Entra admin centre → App registrations → New registration. Supported account types: "Accounts in any organizational directory and personal Microsoft accounts". Redirect URI (Web): the Supabase callback URL from Authentication → Sign In / Providers → Azure.
2. Certificates & secrets → New client secret (copy the *value*). Copy the Application (client) ID.
3. Supabase → Authentication → Sign In / Providers → Azure: switch on, paste the client ID and secret. Leave the tenant URL empty for the default "common" tenant (any Microsoft account).
4. Under API permissions make sure `email` and `openid` are present (the site requests the `email` scope).

### Claude ("Sign in with Claude", beta)
Anthropic offers this as an OpenID Connect sign-in. Per its docs it is in beta, needs a Claude Console organisation, and until Anthropic reviews and publishes the app only listed test users can sign in. It gives the app a name and email only, never access to Claude conversations or billing.
1. Register an OAuth app in the Claude Console and copy the client ID and secret. Use Supabase's callback URL as the redirect URI. Follow Anthropic's current guide: https://platform.claude.com/docs/en/manage-claude/oauth-apps/sign-in-with-claude
2. Supabase → Authentication → Sign In / Providers → Custom OIDC providers → add one with the identifier **`claude`** (it becomes `custom:claude`) and the issuer, client ID and secret from step 1.
3. Add `claude` to `NEXT_PUBLIC_AUTH_PROVIDERS` and redeploy.
Check Anthropic's branding rules for the button before launch. Signing in with Claude does not mean Anthropic endorses Papr; the site's "not affiliated" statement stays.

### ChatGPT
Not offered. OpenAI's "Sign in with ChatGPT" is currently limited to selected partners who register through OpenAI, so there is no way for us to switch it on. Revisit when it opens up; it would be added the same way as Claude (a custom OIDC provider).
