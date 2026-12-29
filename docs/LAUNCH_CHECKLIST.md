# Launch checklist

Things only you can do, or that need real services. None of these are done by the code.

## Must do before opening registration
- [ ] **Pick the Supabase project** for Papr, set `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` (and `NEXT_PUBLIC_SITE_URL`, `SIGNUP_HASH_SECRET`) in the host's environment settings.
- [ ] Run migrations `0001`, `0002`, `0003` in order; promote the first admin.
- [ ] Social sign-in (Google, Microsoft, optionally Claude): create each OAuth app, enable the provider in Supabase, set `NEXT_PUBLIC_AUTH_PROVIDERS` on Vercel and run `supabase/migrations/0004_google_signin.sql` (steps in `docs/AUTH.md`).
- [ ] Supabase Auth: **Confirm email ON**, password minimum 10 with lower/upper/digit, Site URL + redirect URLs (`/auth/callback`), custom SMTP, branded email templates. Details: `docs/AUTH.md`.
- [ ] **Do a real end-to-end test**: sign up with a real inbox, click the link, confirm the trial appears on `/account`, then try a duplicate email variant and confirm no second trial. (Only tested so far against a stub and a scratch database.)
- [ ] Publish reviewed **Terms** and **Privacy Policy** text (Admin → Site content). Sign-up links to both.
- [ ] Test RLS with a real non-admin account: they must not read/write other people's data or admin tables.

## Content and brand
- [ ] Supply the logo (the "Papr." wordmark is temporary) and an Open Graph image.
- [ ] Confirm pricing, plan features and the annual discount (`annualDiscountPercent` is `null` until you decide).
- [ ] Review the Enterprise CTA target (currently sarvopaya.com) and add a Contact page if wanted.
- [ ] Only add testimonials/customer claims that are real; the section hides itself when empty.
- [ ] Keep the Claude demo labelled illustrative; make no Anthropic partnership claims.

## Not built yet
- Subscription checkout/activation (needs a billing provider; trial expiry, plan list and data preservation are ready).
- The customer workspace itself; gate features with `canUsePaidFeatures` in `src/lib/trial.ts`.

## Operational
- [ ] Deploy with a production domain and HTTPS; confirm `robots.txt` / `sitemap.xml` show the real domain.
- [ ] Submit the sitemap to Google Search Console.
- [ ] Consider monitoring and a plan for stronger repeat-trial abuse prevention (phone verification) if needed.

## Verified against the live sites (29 Dec 2026)

- `https://www.paprnow.in/signup` still shows "Account services aren't connected yet": the Supabase variables are missing from the website's Vercel build (see `docs/AUTH.md`).
- `https://app.paprnow.in/api/mcp` is the real connector endpoint: it answers the MCP `initialize` call, rejects `tools/list` without a token ("Missing token") and with a wrong one ("Invalid token"). `https://www.paprnow.in/api/mcp` and everything on `papr.sarvopaya.com` return 404.
- The app also publishes OAuth metadata (`/.well-known/oauth-authorization-server`, PKCE) but no dynamic client registration or protected-resource metadata, so the token-as-request-header route in the walkthrough is the one that fits what exists. Not verified: generating a token on a brand-new account (needs a login), and an end-to-end connection from Claude.
