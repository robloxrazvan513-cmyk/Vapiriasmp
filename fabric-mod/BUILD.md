# Build Vapiria Client (Minecraft 1.21.11)

Verified version targets from the official Fabric 1.21.11 example: Minecraft 1.21.11, Fabric Loader 0.20.1, Fabric API 0.141.7+1.21.11, Java 21, Loom 1.20-SNAPSHOT.

## Build locally
1. Install a 64-bit Java 25 JDK for the current Loom build tool. The mod bytecode is still compiled with Java 21 compatibility (`options.release = 21`).
2. Install Gradle 9.9.0 or newer compatible with the selected Loom version.
3. Open a terminal in `fabric-mod`.
4. Run `gradle build`.
5. The remapped client mod JAR should be created under `build/libs/`.

This source currently draws a local client HUD with the player's name, own health, and target player's health. The tier line is intentionally marked as awaiting server data. It does NOT yet fetch verified tiers, points, duel stats, or settings from the website. It has not yet been compiled or tested on Android launchers.
