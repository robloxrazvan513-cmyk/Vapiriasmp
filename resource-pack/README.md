# Vapiria SMP Resource Pack

**Build target:** Minecraft Java 1.21.11 (pack format 75).

The pack generator creates a valid installable ZIP with:
- electric-blue diamond sword and mace item textures;
- Sword, Mace and TNT category icons;
- 12 HT/LT badge PNGs (HT1–HT6 and LT1–LT6);
- Vapiria pack icon and pack metadata.

## Build
GitHub Actions runs **Build Vapiria Resource Pack** on changes to this folder. Download the artifact named **Vapiria-Resource-Pack-1.21.11** from the workflow run.

The ZIP contains `pack.mcmeta` at its root. On Android/Java Edition, import or copy the ZIP into the Minecraft resourcepacks folder and enable it in Resource Packs.

This pack is a standalone visual pack. It does not award tiers or sync player stats; the server-side Skript manages tier commands.
