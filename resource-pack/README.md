# Vapiria SMP Resource Pack

**Build target:** Minecraft Java 1.21.11 (pack format 75).

This pack includes:
- electric-blue diamond sword and Mace textures;
- Sword, Mace and TNT category icons;
- 12 HT/LT badge PNGs (HT1–HT6 and LT1–LT6);
- a custom Minecraft font at `<font:vapiria:tiers>...</font>` for showing those badges in TAB;
- Vapiria pack icon and metadata.

## TAB badge setup

1. Install and enable this pack on every player's Minecraft client. The image glyphs are rendered client-side; TAB cannot display them if the client does not have this pack.
2. In `plugins/TAB/config.yml`, keep `tablist-name-formatting.enabled: true` and set `components.minimessage-support: true`.
3. Install/reload the updated `server/skript/vapiria.sk` from this repository.
4. Give a tier with `/ht PlayerName HT1` or `/ht PlayerName LT2 sword`.

The Skript sets the TAB prefix to the matching custom font glyph. The badge glyph mapping is listed in `tier-glyphs.json` inside the ZIP.

## Build and download

GitHub Actions runs **Build Vapiria Resource Pack** on changes to this folder. Download the artifact named **Vapiria-Resource-Pack-1.21.11** from the workflow run.

The ZIP contains `pack.mcmeta` at its root. Copy the ZIP into the Minecraft `resourcepacks` folder and enable it.

**Note:** This is a visual tier badge. It does not award tiers or sync player stats to the website. Tier data remains in Skript variables on the server.
