# PKG Tracker + Link Acceptance & Clearance

Tracker where engineers record, for each radio link: the PKG download link, the coordinator,
the finish date, and where it stopped if it is not complete. Email + password sign-in, live updates,
Excel export. Static site (Vercel) + Supabase (database and auth).

## Setup
1. Create a Supabase project. In **SQL Editor**, run both files (each is safe to re-run):
   - `supabase/schema.sql`: PKG links table, access rules and the 97 links.
   - `supabase/acceptance.sql`: Link Acceptance & Clearance table, private `photos` bucket and the 37 existing links.
2. **Authentication → Users**: add a user (email + password) for each engineer. In **Sign In / Providers → Email**, turn off "Allow new users to sign up".
3. Put the **Project URL** and **anon (publishable) key** from **Project Settings → API** into `config.js`. Never put the `service_role` key anywhere in this repo.
4. Push to `main`; Vercel deploys automatically. If the Vercel project has Deployment Protection on, turn it off (Settings → Deployment Protection) since sign-in is handled by Supabase.

## Files
- `index.html` - PKG Tracker page and the sign-in screen.
- `acceptance.html` - Link Acceptance & Clearance (area map, reserves checklist with clearance status, email intake, photos). Opens after sign-in from the top navigation; one login covers both pages.
- `common.js` - shared Supabase client and top navigation.
- `config.js` - Supabase URL and anon key.
- `supabase/schema.sql`, `supabase/acceptance.sql` - tables, row level security (signed-in users only), realtime, storage, seed data.
- `data/source-links.xlsx`, `data/links.seed.json`, `scripts/make_seed.py` - original list and seed generator.

## Data model (`public.links`)
`id, n, site_a, code_a, site_b, code_b, project, action, pkg_url, coordinator, status (todo|partial|done), finished_at, note, updated_at, updated_by`
