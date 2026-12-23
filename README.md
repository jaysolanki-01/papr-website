# Papr — marketing site, CMS and registration

Website for **Papr**, a Claude-integrated invoicing product by Sarvopaya. Next.js (App Router) · TypeScript · Tailwind v4 · Supabase (Postgres, Auth, Storage) · Zod · React Hook Form.

## Run it
```bash
pnpm install
cp .env.example .env.local   # fill in Supabase values (optional for a look-around)
pnpm dev
```
Without Supabase variables the site still runs: marketing pages use built-in defaults, the blog shows an empty state, and sign-up/login say honestly that account services aren't connected.

## Commands
| Command | Purpose |
|---|---|
| `pnpm dev` / `pnpm build` / `pnpm start` | develop / production build / serve it |
| `pnpm lint` · `pnpm typecheck` | static checks |
| `pnpm check:logic` | content-schema, HTML-sanitiser and trial-logic checks |

## Database
Run `supabase/migrations/0001_content.sql`, `0002_cms.sql`, `0003_trial.sql` in order, then promote your first admin (see `docs/CMS.md`).

## Documentation
- `docs/PROJECT_STATUS.md` — what is built, what is not, how each phase was verified
- `docs/LAUNCH_CHECKLIST.md` — everything to do before going live
- `docs/ARCHITECTURE.md` · `docs/DESIGN_SYSTEM.md` · `docs/CMS.md` · `docs/AUTH.md`
