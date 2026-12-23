# Architecture

Next.js App Router, TypeScript, Tailwind v4, `motion`, lucide-react. Pages are Server Components; client components are limited to navigation, hero entrance, the Claude demo and the scroll reveal.

Content access goes through `src/lib/content.ts`. Phase 1 returns typed defaults; Phase 3 swaps these getters for Supabase queries without touching components. Site constants: `src/config/site.ts`.

Layout: `src/components/website/<section>/`, `src/components/ui`, `src/components/animations`.
