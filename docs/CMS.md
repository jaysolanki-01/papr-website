# CMS and admin

The admin lives at `/admin` and is separate from any customer area. Everything public is read from Supabase; if Supabase is not configured the site falls back to built-in defaults and the blog shows an empty state.

## One-time setup
1. Create or choose a Supabase project and set the variables in `.env.example`.
2. Run `supabase/migrations/0001_content.sql`, then `0002_cms.sql` (SQL editor or `supabase db push`). `0002` drops the unused `faqs` table from `0001` and adds `site_content`, `registration_enquiries` and the public `media` storage bucket.
3. In Authentication, create your admin user (email + password). Then promote it in the SQL editor:
   ```sql
   insert into public.profiles (id, role)
   select id, 'admin' from auth.users where email = 'you@example.com'
   on conflict (id) do update set role = 'admin';
   ```
4. Disable public sign-ups for the admin project's auth settings until Phase 4 (customer registration) is built, or anyone could create a non-admin account. Non-admin accounts cannot read or write any admin data.

## How access is enforced
- `src/proxy.ts` redirects signed-out visitors away from `/admin/*`.
- Every admin page and server action calls `requireAdmin()` (signed in **and** `is_admin()`).
- Row-level security is the real boundary: only `is_admin()` can write content, posts, media or enquiries; the public can read only published content.

## What is editable
- **Blog:** create, edit, delete, draft / publish now / schedule, preview, featured image, rich text, category, tags, author, slug, reading time, related articles, SEO (meta, canonical, Open Graph, noindex). Article schema is generated from these fields.
- **Site content** (`/admin/content`): homepage hero, Claude section heading, features, how-it-works, trial CTA, pricing intro, plans / prices / limits / comparison / annual discount, navigation, footer, FAQs, testimonials, SEO defaults. Each document is validated by a Zod schema (`src/lib/cms/specs.ts`) before saving; an invalid stored document never breaks the site (defaults are used).
- **Media library**, **authors and categories**, **registration enquiries** (read and status).

## Notes
- Scheduled posts go live when their time passes. Public pages refresh within 5 minutes (ISR), or immediately on the next save.
- Article HTML is sanitised on save (`sanitizeArticle`): scripts, iframes, event handlers and `javascript:` links are removed.
- To add a new editable section: add a Zod schema + defaults + field list to `specs.ts`; the admin form appears automatically; read it with `getContent("key")`.
