# Vapiria Client Mod — Fabric 1.21.11

This folder documents the client-mod build stage. The mod is not yet a compiled or tested JAR.

Planned implementation: client-side HUD, tier badges, target health, points, duel stats, configurable movable/resizable widgets. Data must come from a server-authoritative plugin/bridge; the client must never decide ranks or grant rewards.

## Compatibility
- Minecraft: 1.21.11 target
- Loader: Fabric (verify exact Loader/API versions before building)
- Android: only if the chosen launcher supports this Fabric build and all dependencies; phone support is not guaranteed.

## Build
A Gradle/Loom project will be added after the server data protocol is fixed. Do not install an untested JAR on the live server.
