# Papr design system (Phase 1)

- **Palette:** background `#000000`, surface `#151515`, border `#262626`, muted text `#999999`, white, accent `#ED2830`. Tokens live in `src/app/globals.css` (`@theme inline`).
- **Accent use:** primary CTA, eyebrow labels, active/overdue states, small status dots, chart highlight. Nothing else.
- **Type:** Geist Sans/Mono via the `geist` package (self-hosted, no layout shift). Hero `clamp(2.75rem, 8vw, 5.5rem)`, h2 `clamp(2rem, 5vw, 3.5rem)`. Sentence case throughout.
- **Liquid glass:** `.glass` utility (blur 18px, saturate 1.5, inset top highlight). Used only on the nav, hero Claude chip, mobile menu, "glass" buttons and the demo status pill. Falls back to a solid surface under `prefers-reduced-transparency`.
- **Motion:** `motion/react`. `Reveal` scroll reveal (once), hero entrance, Claude demo sequence (plays once, replayable). All respect `prefers-reduced-motion`.
- **Mockups:** real HTML/CSS, always labelled "Illustrative sample data". Data in `src/config/sample-data.ts`.
- **Logo:** temporary typographic wordmark (`components/ui/logo.tsx`). Replace when the real asset is supplied.
