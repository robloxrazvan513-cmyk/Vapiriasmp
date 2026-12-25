# Vapiria SMP build status

## Stage 1 — committed
- Responsive Romanian-first black/blue website shell.
- Server address prefilled as Vapiriasmp.aternos.me.
- Copy-IP button and external server status lookup.
- Custom SVG logo and twelve HT/LT badge artwork.
- GitHub Pages deployment workflow (Pages source still must be set to GitHub Actions).
- Supabase schema foundation with RLS and founder-only registration-code creation.
- Skript starter with /smp, /regulament, /bans, /locuri, /pvp, /duel, /tier, /top and /cadou.
- Fabric 1.21.11 client HUD starter source and CI build workflow.
- Initial downloadable resource pack ZIP generated separately.

## Not complete / not yet verified
- Supabase project has not been created or connected.
- Google OAuth credentials and redirect URLs are not configured.
- Founder account has not been bootstrapped.
- Admin interface CRUD screens are not implemented.
- Staff audit triggers and all role permission matrices need completion.
- Whitelist approval does not yet execute the Aternos whitelist command.
- Website/server API bridge is not implemented.
- Server-to-site live player counts are currently from an external status query, not an authenticated server bridge.
- Rankings, season archive, duels and points are not synchronized.
- Push notifications need a service worker, VAPID keys and a trusted backend sender.
- Daily reward is local Skript-only and has no offline queue or website claim sync.
- LiteBans integration is not configured.
- Fabric HUD only shows local player/target health; no verified tiers or profile data are received yet.
- Fabric JAR has not been built or tested in Minecraft / Mojo / Pojav / Zalith.
- Resource pack ZIP was checked for ZIP integrity, but not tested in Minecraft 1.21.11 or installed on Aternos.

## Next stages
1. Connect Supabase, verify RLS, and bootstrap the founder account.
2. Implement the mobile admin panel and audit log.
3. Complete server integration only after confirming the Aternos plugin/addon route.
4. Finish tier/ranking protocol and connect the Fabric client HUD.
5. Build and test the resource pack and Fabric JAR on a real client/server.
