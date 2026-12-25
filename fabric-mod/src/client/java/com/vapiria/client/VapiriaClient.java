package com.vapiria.client;

import net.fabricmc.api.ClientModInitializer;
import net.fabricmc.fabric.api.client.rendering.v1.hud.HudElementRegistry;
import net.minecraft.client.Minecraft;
import net.minecraft.resources.Identifier;
import net.minecraft.world.entity.player.Player;

public final class VapiriaClient implements ClientModInitializer {
    private static final int PANEL = 0xD9081424;
    private static final int BLUE = 0xFF38BFFF;
    private static final int WHITE = 0xFFF1F7FF;
    private static final int MUTED = 0xFF9AB4D0;
    private static final int RED = 0xFFFF737D;

    @Override
    public void onInitializeClient() {
        HudElementRegistry.addLast(
            Identifier.fromNamespaceAndPath("vapiria", "main_hud"),
            (graphics, deltaTracker) -> {
                Minecraft client = Minecraft.getInstance();
                if (client.player == null || client.options.hideGui) return;

                int x = 12;
                int y = 12;
                graphics.fill(x - 7, y - 6, x + 184, y + 67, PANEL);
                graphics.fill(x - 7, y - 6, x + 184, y - 3, BLUE);
                graphics.drawString(client.font, "VAPIRIA SMP", x, y, BLUE, true);
                graphics.drawString(client.font, "Jucator: " + client.player.getName().getString(), x, y + 14, WHITE, true);
                graphics.drawString(client.font, String.format("Viata: %.1f HP", client.player.getHealth()), x, y + 28, RED, true);
                graphics.drawString(client.font, "Tier: conectare server in curs", x, y + 42, MUTED, true);

                if (client.crosshairPickEntity instanceof Player target) {
                    String targetLine = target.getName().getString() + "  |  " + String.format("%.1f HP", target.getHealth());
                    graphics.drawString(client.font, targetLine, x, y + 56, WHITE, true);
                }
            }
        );
    }
}
