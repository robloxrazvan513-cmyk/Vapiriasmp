# Aternos: what is and is not possible

Checked against the Aternos Help Center on 26 December 2026.

## Supported workflow
1. Select **PaperMC** or **Purpur** from Software if you need Bukkit plugins.
2. Select the Minecraft version supported by the server.
3. Open **Content → Plugins** and install Skript only if the catalog offers a compatible build.
4. Start the server once, then stop it and inspect **Files → plugins/Skript/scripts**.
5. Upload or create `vapiria.sk` in the Skript scripts folder only if the file manager accepts it.
6. Start the server and run `/sk reload vapiria`; inspect the console for syntax errors.

## Hard limits
- Aternos blocks arbitrary custom plugin and mod JAR uploads. A custom Vapiria Paper plugin cannot simply be uploaded.
- Plugins not in the Aternos content library cannot be installed.
- Aternos does not offer FTP.
- Aternos can expose a web service behind its reverse proxy on port 80, but that does not make arbitrary server-side code deployable.
- Aternos server is not guaranteed to stay online 24/7; don't build a web feature that assumes the server process is always running.
- The Fabric HUD mod is client-side and does not need to be installed on Aternos. It still needs an authoritative server-side data source for tiers.

## Integration plan
The website will be hosted separately (GitHub Pages) and use Supabase for user accounts and data. A server bridge must use an Aternos-approved plugin/addon and a narrowly scoped secret stored server-side. The current Skript file does not call the website or Supabase. No service-role key belongs in Skript, browser code, or a public GitHub repository.

## Features that require a different host or verified catalog plugin
- Uploading a custom Java plugin JAR: not possible on Aternos.
- Arbitrary custom plugin HTTP bridge: not possible unless a compatible plugin/addon is in the Aternos library.
- Always-on scheduled tasks while the server is stopped: not possible on the Minecraft process; run these from the website/backend instead.
- Full LiteBans sync: requires LiteBans to be available for the selected Paper version and its database/configuration to be accessible. Otherwise the website can only display bans imported or entered separately.
