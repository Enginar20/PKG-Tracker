# PKG Tracker

Tracker where engineers record, for each radio link: the PKG download link, the coordinator,
the finish date, and where it stopped if it is not complete. Email + password sign-in, live updates,
Excel export. Static site (Vercel) + Supabase (database and auth).

## Setup
1. Create a Supabase project. In **SQL Editor**, run `supabase/schema.sql` (creates the `links` table, access rules and the 97 links; safe to re-run).
2. **Authentication → Users**: add a user (email + password) for each engineer. In **Sign In / Providers → Email**, turn off "Allow new users to sign up".
3. Put the **Project URL** and **anon (publishable) key** from **Project Settings → API** into `config.js`. Never put the `service_role` key anywhere in this repo.
4. Push to `main`; Vercel deploys automatically. If the Vercel project has Deployment Protection on, turn it off (Settings → Deployment Protection) since sign-in is handled by Supabase.

## Files
- `index.html` - the app (HTML/CSS/JS, uses supabase-js and SheetJS from CDNs).
- `config.js` - Supabase URL and anon key.
- `supabase/schema.sql` - table, row level security (signed-in users read and update), realtime, seed data.
- `data/source-links.xlsx`, `data/links.seed.json`, `scripts/make_seed.py` - original list and seed generator.

## Data model (`public.links`)
`id, n, site_a, code_a, site_b, code_b, project, action, pkg_url, coordinator, status (todo|partial|done), finished_at, note, updated_at, updated_by`
