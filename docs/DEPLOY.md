# Deploying the website to Vercel

Use a **new** Vercel project for this website. Do not use or modify the existing `papr` project: it serves the invoicing app at `papr.sarvopaya.com`.

## 1. Import the repo
1. Vercel dashboard → **Add New → Project** → import `jaysolanki-01/papr-website`.
2. Framework: Next.js (auto-detected). Project name: `papr-website`.
3. **Production Branch** (Settings → Git): set to `claude/festive-johnson-04ifm1` until you merge it into your default branch, then switch to that branch.

## 2. Environment variables (Production and Preview)
| Name | Value |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://pkeglbufrjtnzqguayqs.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Project Settings → API → **anon public** key. Never use `service_role`. |
| `NEXT_PUBLIC_SITE_URL` | Your final address with no trailing slash, e.g. `https://papr-website.vercel.app` or your own domain |
| `SIGNUP_HASH_SECRET` | Any long random string, e.g. the output of `openssl rand -hex 32` |

If you change `NEXT_PUBLIC_SITE_URL` later, redeploy (it is baked in at build time).

## 3. Tell Supabase about the live address
Supabase → Authentication → **URL Configuration**:
- Site URL: your live address.
- Redirect URLs: add `https://YOUR-ADDRESS/auth/callback`.
Without this, verification and password-reset emails will not log people in.

## 4. Before sharing the link
Work through `docs/LAUNCH_CHECKLIST.md`: Auth settings (Confirm email ON, password rules, SMTP), publish Terms and Privacy text, and do a real sign-up with your own inbox.

## Custom domain
Project → Settings → Domains. Use a different name from `papr.sarvopaya.com` (for example `www.papr.com` or `papr.sarvopaya.com`'s parent landing address, as you prefer), because `papr.sarvopaya.com` is already attached to the invoicing app.
