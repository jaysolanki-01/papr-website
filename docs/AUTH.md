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
