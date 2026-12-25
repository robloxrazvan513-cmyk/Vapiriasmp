# Vapiria SMP

Private Minecraft SMP project. Default server: `Vapiriasmp.aternos.me`.

## Project layout
- `index.html`, `assets/`: responsive Romanian-first website.
- `supabase/schema.sql`: database schema and row-level security baseline.
- `server/skript/vapiria.sk`: Aternos-compatible Skript starter commands (install Skript from Aternos Content first).
- `fabric-mod/`: Fabric 1.21.11 client-mod source scaffold.
- `resource-pack/`: resource-pack source and installation notes.

## Important deployment facts
Aternos does not allow arbitrary custom plugin/mod JAR uploads. Only content available in its catalog can be installed. The website can be hosted separately (GitHub Pages), with Supabase for Auth and data. For server-to-site actions, an approved Aternos plugin/addon and a secure bridge must be confirmed before enabling them.

## Website setup
1. Create a Supabase project.
2. Run `supabase/schema.sql` in the SQL Editor.
3. Enable Google under Authentication → Providers and configure OAuth redirect URLs.
4. Copy the project URL and publishable key into `assets/js/config.js`.
5. Deploy the repository with GitHub Pages.

Never put a Supabase secret/service-role key in browser code or this repository. The publishable key is intended for browser use and is restricted by RLS.

## Founder bootstrap
Sign in with Google once. In Supabase SQL Editor, find that account's UUID in Authentication → Users, then run:
```sql
insert into public.staff_roles(user_id, role, granted_by)
values ('YOUR_AUTH_USER_UUID', 'founder', 'YOUR_AUTH_USER_UUID');
```
Only the founder role can grant/revoke staff roles. Do not publish the UUID in a public issue.

## Current implementation status
This repository is the first build stage. The website shell and schema are the foundation; real server bridge, push delivery, live ranking ingestion, whitelist execution, and production moderation workflows require deployment credentials and an approved Aternos integration. They must not be treated as active until tested end-to-end.
