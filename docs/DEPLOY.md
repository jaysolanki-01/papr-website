# Deploying the website to Vercel

Use a **new** Vercel project for this website. Do not use or modify the existing `papr` project: it serves the invoicing app (its domain is `app.paprnow.in`).

## 1. Import the repo
1. Vercel dashboard → **Add New → Project** → import `jaysolanki-01/papr-website`.
2. Framework: Next.js (auto-detected). Project name: `papr-website`.
3. **Production Branch** (Settings → Git): set to `claude/festive-johnson-04ifm1` until you merge it into your default branch, then switch to that branch.

## 2. Environment variables (Production and Preview)
| Name | Value |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://pkeglbufrjtnzqguayqs.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Project Settings → API → **anon public** key. Never use `service_role`. |
| `NEXT_PUBLIC_SITE_URL` | `https://www.paprnow.in` (no trailing slash) |
| `NEXT_PUBLIC_APP_URL` | `https://app.paprnow.in` (where the invoicing app and its Claude connector live) |
| `SIGNUP_HASH_SECRET` | Any long random string, e.g. the output of `openssl rand -hex 32` |

If you change `NEXT_PUBLIC_SITE_URL` later, redeploy (it is baked in at build time).

## 3. Tell Supabase about the live address
Supabase → Authentication → **URL Configuration**. The same Supabase project also serves the invoicing app, so **leave the Site URL as it is** (changing it would change where the app's own emails point). Only add to Redirect URLs:
- `https://www.paprnow.in/auth/callback**`
- `http://localhost:3000/auth/callback**` (for local testing)
Without this, verification and password-reset emails will not log people in.

## 4. Before sharing the link
Work through `docs/LAUNCH_CHECKLIST.md`: Auth settings (Confirm email ON, password rules, SMTP), publish Terms and Privacy text, and do a real sign-up with your own inbox.

## Custom domain
Project → Settings → Domains. This website is served at `www.paprnow.in`. The invoicing app keeps `app.paprnow.in`.
