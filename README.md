# PKG Tracker + Link Acceptance & Clearance

Tracker where engineers record, for each radio link: the PKG download link, the coordinator,
the finish date, and where it stopped if it is not complete. Email + password sign-in, live updates,
Excel export. Static site (Vercel) + Supabase (database and auth).

## Setup
1. Create a Supabase project. In **SQL Editor**, run these three files in order (each is safe to re-run):
   1. `supabase/schema.sql`: PKG links table and the 97 links.
   2. `supabase/acceptance.sql`: Link Acceptance & Clearance table, private `photos` bucket and the 37 existing links.
   3. `supabase/roles.sql`: roles (admin, engineer, viewer, pending) and all access rules.
2. **Authentication**: create your own account first (Users → Add user, or Request access on the sign-in page). The first account becomes **admin**; accounts that already existed become engineers (the oldest one admin). Later accounts start as **pending** until an admin approves them on the Admin page.
3. Authentication → Sign In / Providers → Email: keep sign-ups on if people should use Request access. Turn "Confirm email" off if you do not want confirmation emails, otherwise new people must click the link we send.
4. Put the **Project URL** and **anon (publishable) key** from **Project Settings → API** into `config.js`. Never put the `service_role` key anywhere in this repo.
5. Push to `main`; Vercel deploys automatically. If Vercel Deployment Protection is on, turn it off (Settings → Deployment Protection) because sign-in is handled by Supabase.

## Files
- `login.html` - sign in, request access, reset password.
- `index.html` - Home: progress of both systems and what needs attention.
- `pkg.html` - PKG Tracker.
- `acceptance.html` - Link Acceptance & Clearance (area map, reserves checklist with clearance status, email intake, photos).
- `admin.html` - approve new accounts and set roles (admins only).
- `common.js` - Supabase client, sign-in guard, role lookup, top navigation. `site.css` - shared styles. `config.js` - Supabase URL and anon key.
- `supabase/*.sql` - tables, roles, access rules, storage, seed data.
- `data/source-links.xlsx`, `data/links.seed.json`, `scripts/make_seed.py` - original PKG list and seed generator.

## Data model (`public.links`)
`id, n, site_a, code_a, site_b, code_b, project, action, pkg_url, coordinator, status (todo|partial|done), finished_at, note, updated_at, updated_by`
