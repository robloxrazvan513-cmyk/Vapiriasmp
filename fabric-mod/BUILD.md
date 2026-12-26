# Vapiria Client — Minecraft 1.21.11

## HUD and website sync
- Shows the local player's name and health.
- Reads Sword, Mace and TNT tier, points, wins and losses from the active Vapiria season.
- Shows the targeted player's name and health.
- Refreshes website data every 30 seconds, only while connected to `Vapiriasmp.aternos.me`.
- All HTTP requests run on a dedicated daemon thread with 5-second connect/read timeouts. Rendering and movement never wait for the network.
- Uses the public Supabase publishable key and public read policies. No service-role key or private secret is included.
- This client mod is read-only: it cannot award tiers or write match results. Admin approval on the website updates the database; the mod then displays the updated values on its next refresh.

## Build
1. Java 25 JDK and Gradle 9.9.0.
2. Run `gradle build --no-daemon` in this directory.
3. JAR output: `build/libs/`.

## Compatibility
This build targets Minecraft 1.21.11 / Fabric. The HUD registration API differs between older Minecraft versions, so separate version-specific builds are required for 1.21.1, 1.21.4 and 1.21.5–1.21.9. This JAR must not be installed on those versions.
