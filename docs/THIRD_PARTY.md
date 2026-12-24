# Third-party UI used, and how

| Library | Where it is used | How it is included | Licence |
|---|---|---|---|
| **Ark UI** (`@ark-ui/react`, github.com/chakra-ui/ark) | Mobile navigation (Dialog), FAQ (Accordion), billing toggle (SegmentGroup), account menu (Menu) | npm dependency. Headless: gives keyboard handling, focus trapping, Escape/outside-click, ARIA. Styling is ours. | MIT |
| **transitions.dev** (github.com/Jakubantalik/transitions.dev) | `src/app/transitions.css`: menu dropdown, panel reveal, accordion, error shake | Published timings/easing/values re-expressed as keyframes keyed to Ark's `data-state` (Ark waits for CSS animations before unmounting). All honour `prefers-reduced-motion`. | Transitions.dev License: free for commercial use and modification; the library itself may not be redistributed as a competing product |
| **EvilCharts** (github.com/legions-developer/evilcharts) | `src/components/charts/evil/*` (source copied, MIT notice in `LICENSE-evilcharts`); used by `charts/revenue-chart.tsx` in the Product preview | Source copy of its Recharts area chart + shared chart parts. Runs on `recharts`. Loaded only when the preview nears the viewport. | MIT |
| **BoardUI** (github.com/BoardUI/boardui) | `src/components/dashboard/*`: `use-count-up.ts` (copied unchanged), stat card and progress rail written after its dashboard patterns; used on `/account` | BoardUI's own components depend on its design tokens, react-aria and ~30 internal files, so only the small hook is copied and the patterns are re-implemented with Papr tokens. Licence copy: `src/components/dashboard/LICENSE-boardui`. | MIT |
| **xyflow / React Flow** (`@xyflow/react`, github.com/xyflow/xyflow) | `src/components/website/flow/*`: the "process" diagram on the homepage | npm dependency, loaded only when the section nears the viewport. Read-only (no dragging, no scroll or zoom capture); the canvas is hidden from assistive tech and a visually hidden list carries the same content. The small "React Flow" attribution is left visible, as its licence expects. | MIT |

## Notes
- The revenue chart on the website shows **illustrative sample data** and says so. The account dashboard shows **only real values** (days remaining, dates, access state).
- Ark gotcha: never set your own `id` on an Ark part (`Dialog.Content` etc.). Ark finds its elements by generated ids; overriding them silently disables focus trapping, Escape and outside-click.
- To re-sync a vendored file, diff against the upstream repo and re-run `pnpm lint && pnpm typecheck`.

## Brand assets
The Papr logo files in `public/brand/` and `public/og.png` come from artwork supplied by the project owner. `papr-logo-dark.png`, `papr-lockup-dark.png` and `papr-mark.png` are the dark-background artwork with the black background made transparent; `papr-logo-light.png` and `papr-mark-light.png` are kept for light backgrounds (not used on the site yet). `src/app/icon.png` and `apple-icon.png` are the mark on a black tile.

The Claude mark in `public/brand/claude-icon.png` was supplied by the project owner and is shown before the word "Claude" to name the integration. It does not imply any partnership with or endorsement by Anthropic; the site keeps its "not affiliated" statement.
