# Project status

## Phase 1 — done
Design system, navigation, hero, product preview, Claude integration demo, six feature mockups, how it works, trial CTA, footer, `/signup` placeholder (honest "not connected" notice).

## Deliberately not yet built
- Pricing, FAQ, Resources/blog (Phase 2). Their nav and footer links are hidden until they exist.
- Login, Privacy, Terms, Contact links: hidden until real routes and approved legal text exist.
- Copy is not yet CMS-editable (Phase 3). Hero/feature/step copy is currently in components.
- Supabase, auth, trial logic (Phases 3-4). No env vars are needed yet.

## Checks
`pnpm lint`, `pnpm typecheck`, `pnpm build` pass. No horizontal overflow at 390/820/1280/1600 px.
