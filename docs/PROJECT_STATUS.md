# Project status

## Phase 1 — done
Design system, navigation, hero, product preview, Claude integration demo, six feature mockups, how it works, trial CTA, footer, `/signup` placeholder (honest "not connected" notice).

## Phase 2 — done
- `/pricing` and homepage pricing: monthly/annual toggle, popular highlight, per-plan trial messaging, feature comparison table. All plan data in `src/config/pricing.ts` (`annualDiscountPercent: null` = no discount advertised; per-plan `annualPrice` overrides).
- FAQ accordion (keyboard accessible, FAQPage JSON-LD), served via `getFaqs()` (Supabase `faqs` table, else defaults).
- `/blog` (category filter), `/blog/[slug]` (SEO fields, Article JSON-LD, related posts, canonical, noindex), homepage Resources strip (hidden until posts exist), `sitemap.xml`, `robots.txt`.
- `supabase/migrations/0001_content.sql`: content tables + RLS. Validated on a scratch Postgres 16 (applies cleanly; anon reads only live posts). **Not applied to any Supabase project.**
- Blog reads Supabase when `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` are set; otherwise shows an honest empty state. No articles are hardcoded.

## Phase 3 — done (see docs/CMS.md)
Admin sign-in with admin-only access, blog CRUD (draft / publish / schedule / preview, rich text, SEO, tags, related), media library with uploads, authors and categories, schema-driven editor for all homepage copy, pricing, FAQs, testimonials, navigation, footer and SEO, registration enquiries list, migration `0002_cms.sql`.
**Verification:** lint, typecheck, build pass; migrations applied to a scratch Postgres 16 with RLS behaviour checked (anon/non-admin read-only, admin writes); admin UI driven in a browser against a request-logging stub of the Supabase API (saves, validation, scheduling timezone, tag de-duplication, non-admin lockout); sanitiser unit checks (`scripts/check-sanitize.ts`, `scripts/check-content.ts`). **Not yet verified against a real Supabase project**: real sign-in, storage uploads, and the RLS policies through PostgREST.

## Phase 4 — done (see docs/AUTH.md)
Signup (validation, password rules, terms, phone optional), email verification with resend, login (unverified handling), forgot/reset password, `/account` with trial countdown / expired / not-eligible states, 7-day trial created by a database trigger on verification, one-trial-per-person/company controls, sign-up rate limit, disposable-email refusal, `/terms` and `/privacy` (CMS text), Login link in navigation, migration `0003_trial.sql`.
**Verification:** migration run on a scratch Postgres 16 (trial timing, duplicate-trial blocking, rate limit, users can't edit trials); full flows driven in a browser against a stub of Supabase Auth (validation, verify, resend, rate limit, wrong/unverified/valid login, open-redirect blocked, account states, forgot/reset, bad callback, mobile overflow); `scripts/check-trial.ts` unit checks. **Not yet verified against real Supabase:** actual email delivery, the PKCE verification link, and Supabase's own password policy.

## Deliberately not yet built
- Enterprise CTA currently links to sarvopaya.com (no contact route yet).
- Contact page/link (no route yet). Terms and Privacy pages exist but have no text until you add it in the CMS.
- The Claude demo conversation and the product-preview/mockup sample data are fixed in code (illustrative).
- Subscription checkout/activation and the customer workspace (outside this phase; no billing provider connected).

## Checks
`pnpm lint`, `pnpm typecheck`, `pnpm build` pass. No horizontal overflow at 390/820/1280/1600 px.
