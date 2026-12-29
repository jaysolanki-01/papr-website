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

## Phase 5 — done
Measured, not assumed (production build, local):
- **Accessibility:** axe-core (WCAG 2.0/2.1 A+AA + best practices) on 8 pages × desktop and mobile — 0 violations after fixes. Fixes made: white-on-red buttons darkened slightly (`--color-accent-fill`, 4.24→4.7:1), small red/grey text lightened, invoice-sheet greys, always-underlined in-text links, `/pricing` now has an `<h1>` with a correct heading order, 44px tap targets for logo and footer links on touch widths.
- **Lighthouse (headless):** Accessibility 100, Best Practices 100, SEO 100 on `/` and `/pricing`; Performance 99–100 (mobile LCP 0.8–0.9 s, CLS 0, TBT 100–130 ms; desktop LCP 0.2 s). `/signup` SEO scores 63 by design (it is `noindex`).
- **SEO:** one `<h1>` per page, titles/descriptions/Open Graph, canonicals (added to `/`), FAQPage JSON-LD, `robots.txt` blocks `/admin`, sitemap includes `/terms` and `/privacy`.
- **Keyboard & motion:** nav focus rings, pricing toggle arrow keys, FAQ Enter/Space, `prefers-reduced-motion` shows content and the final demo state instantly.
- **Responsive:** no horizontal overflow at 320/360/390/768/1024/1440 on home, pricing, blog, signup and login.
- `pnpm lint`, `pnpm typecheck`, `pnpm build`, `pnpm check:logic` (40 checks) pass.
- Not measured: real-device testing, screen-reader listening tests, Lighthouse against a deployed URL with real network and a populated blog. See `docs/LAUNCH_CHECKLIST.md`.

## UI libraries pass — done (see docs/THIRD_PARTY.md)
Ark UI (nav dialog, FAQ accordion, billing toggle, account menu), transitions.dev motion, EvilCharts area chart in the product preview, BoardUI-style stat cards + progress on `/account`. Verified in a browser: Escape/focus-return/link-close on the nav sheet, ArrowRight on the billing toggle, FAQ Enter/Space, account menu keyboard use and sign-out, error shake, reduced motion disables animations; axe 0 violations (8 pages x 2 widths); Lighthouse mobile perf 99 (chart library deferred until near viewport). Kobra (kobra.systems) was deliberately not used: its terms forbid publishing its components in a public repository, and this repo is public. Revisit if the repo becomes private.

## Connect-to-Claude walkthrough — done
New homepage section `#connect` (after the Claude demo): five steps, animated. Autoplays only while on screen, pauses on hover/focus or with the Pause button, any step can be clicked, a real "Copy address" button copies the connector URL, and with reduced motion it never autoplays and shows final states instantly. Wording, sub-steps, connector URL and example questions are editable in Admin → Site content → "Homepage: connect to Claude" (`home.connect`); the small interface pictures are illustrative, fixed and labelled. Includes the "not affiliated with Anthropic" line.
Verified in a browser (autoplay, click, pause, copy, reduced motion, 390px no overflow); axe 0 violations; Lighthouse mobile perf 98 / a11y 100 / SEO 100.

## Process diagram + hydration fix — done
Homepage `#process` section: animated read-only flow (xyflow) of how a request becomes an approved document, editable in Admin → Site content → "Homepage: process diagram" (`home.flow`). Horizontal from 1024px, vertical below. Edges stop animating with reduced motion.
Also fixed a Phase 1 bug: with "reduce motion" on, the home page logged React hydration error #418 (Claude demo icons / replay button). New hook `useSafeReducedMotion` renders the server's markup first. Verified no errors on `/`, `/pricing`, `/blog`, `/login`, `/terms` with reduced motion.

## Service-business content — done
New editable homepage sections: `home.audience` ("Built for service businesses", 8 business types, `#built-for`) and `home.benefits` (7 tabbed benefit groups, `#benefits`, Ark Tabs with replaying animations). Hero, Claude section, features, how-it-works, FAQ (4 new questions), SEO description and nav were rewritten to match. Claims taken from the owner's brief and worth re-confirming before launch: digital signing (the site no longer says "legally binding" until a lawyer approves it), Razorpay payment links, reminders on day 1/7/14, role names (owner/admin/employee/accountant), audit trail. Plan limits for these features are not stated anywhere yet.

## Deliberately not yet built
- Enterprise CTA currently links to sarvopaya.com (no contact route yet).
- Contact page/link (no route yet). Terms and Privacy pages exist but have no text until you add it in the CMS.
- The Claude demo conversation and the product-preview/mockup sample data are fixed in code (illustrative).
- Subscription checkout/activation and the customer workspace (outside this phase; no billing provider connected).

## Checks
`pnpm lint`, `pnpm typecheck`, `pnpm build` pass. No horizontal overflow at 390/820/1280/1600 px.
