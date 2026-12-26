package com.vapiria.client;

import com.google.gson.JsonArray;
import com.google.gson.JsonElement;
import com.google.gson.JsonObject;
import com.google.gson.JsonParser;
import net.fabricmc.api.ClientModInitializer;
import net.fabricmc.fabric.api.client.event.lifecycle.v1.ClientTickEvents;
import net.fabricmc.fabric.api.client.rendering.v1.hud.HudElementRegistry;
import net.minecraft.client.Minecraft;
import net.minecraft.resources.Identifier;
import net.minecraft.world.entity.player.Player;

import java.io.BufferedReader;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;

public final class VapiriaClient implements ClientModInitializer {
    private static final String API = "https://yxypddzxzelntbdyqayd.supabase.co";
    // Publishable key: public browser key, protected by Supabase RLS. Never put a service-role key here.
    private static final String PUBLIC_KEY = "sb_publishable_4Eg6bcHdNAbUlGsnoXnihg_xSXYBCqL";
    private static final int PANEL = 0xE9081424;
    private static final int BLUE = 0xFF38BFFF;
    private static final int WHITE = 0xFFF1F7FF;
    private static final int MUTED = 0xFF9AB4D0;
    private static final int RED = 0xFFFF737D;
    private static final int GREEN = 0xFF62E6A7;

    private static final ScheduledExecutorService SYNC = Executors.newSingleThreadScheduledExecutor(task -> {
        Thread thread = new Thread(task, "Vapiria-Site-Sync");
        thread.setDaemon(true);
        return thread;
    });

    private static volatile String currentPlayerName;
    private static volatile String syncStatus = "Aștept conectarea la Vapiria";
    private static volatile Map<String, CategoryStats> categoryStats = Map.of();

    private record CategoryStats(String tier, int points, int wins, int losses) {}

    @Override
    public void onInitializeClient() {
        // Only copies the username on the client thread. Network work runs on a separate daemon thread.
        ClientTickEvents.END_CLIENT_TICK.register(client -> {
            if (client.player == null || !isVapiriaServer(client)) {
                currentPlayerName = null;
                return;
            }
            currentPlayerName = client.player.getGameProfile().getName();
        });

        // One lightweight refresh every 30 seconds; never blocks rendering or player movement.
        SYNC.scheduleWithFixedDelay(() -> {
            String name = currentPlayerName;
            if (name == null || name.isBlank()) return;
            try {
                syncPlayer(name);
            } catch (Exception exception) {
                syncStatus = "Site indisponibil · se reîncearcă";
            }
        }, 3, 30, TimeUnit.SECONDS);

        HudElementRegistry.addLast(
            Identifier.fromNamespaceAndPath("vapiria", "main_hud"),
            (graphics, deltaTracker) -> {
                Minecraft client = Minecraft.getInstance();
                if (client.player == null || client.options.hideGui) return;

                int x = 12;
                int y = 12;
                graphics.fill(x - 7, y - 6, x + 204, y + 112, PANEL);
                graphics.fill(x - 7, y - 6, x + 204, y - 3, BLUE);
                graphics.drawString(client.font, "VAPIRIA SMP", x, y, BLUE, true);
                graphics.drawString(client.font, "Jucător: " + client.player.getName().getString(), x, y + 13, WHITE, true);
                graphics.drawString(client.font, String.format(Locale.ROOT, "Viață: %.1f HP", client.player.getHealth()), x, y + 26, RED, true);

                CategoryStats sword = categoryStats.get("sword");
                CategoryStats mace = categoryStats.get("mace");
                CategoryStats tnt = categoryStats.get("tnt");
                drawCategory(graphics, client, "Sword", sword, x, y + 41);
                drawCategory(graphics, client, "Mace", mace, x, y + 54);
                drawCategory(graphics, client, "TNT", tnt, x, y + 67);

                int statusColor = syncStatus.startsWith("Sincronizat") ? GREEN : MUTED;
                graphics.drawString(client.font, syncStatus, x, y + 83, statusColor, true);

                if (client.crosshairPickEntity instanceof Player target) {
                    String targetLine = target.getName().getString() + " · " + String.format(Locale.ROOT, "%.1f HP", target.getHealth());
                    graphics.drawString(client.font, targetLine, x, y + 97, WHITE, true);
                }
            }
        );
    }

    private static boolean isVapiriaServer(Minecraft client) {
        var server = client.getCurrentServer();
        if (server == null || server.ip == null) return false;
        return server.ip.toLowerCase(Locale.ROOT).contains("vapiriasmp.aternos.me");
    }

    private static void drawCategory(net.minecraft.client.gui.GuiGraphics graphics, Minecraft client,
                                     String label, CategoryStats stats, int x, int y) {
        String value = stats == null
            ? label + ": —"
            : label + ": " + safeTier(stats.tier()) + " · " + stats.points() + "p · " + stats.wins() + "V/" + stats.losses() + "Î";
        graphics.drawString(client.font, value, x, y, stats == null ? MUTED : WHITE, true);
    }

    private static String safeTier(String tier) {
        return tier == null || tier.isBlank() ? "Fără tier" : tier;
    }

    private static void syncPlayer(String minecraftName) throws Exception {
        String encodedName = URLEncoder.encode(minecraftName, StandardCharsets.UTF_8);
        JsonArray profiles = getArray("/rest/v1/profiles?select=id&minecraft_name=eq." + encodedName + "&limit=1");
        if (profiles.isEmpty()) {
            categoryStats = Map.of();
            syncStatus = "Contul Minecraft nu este asociat";
            return;
        }

        String userId = profiles.get(0).getAsJsonObject().get("id").getAsString();
        JsonArray seasons = getArray("/rest/v1/seasons?select=id&active=eq.true&limit=1");
        if (seasons.isEmpty()) {
            categoryStats = Map.of();
            syncStatus = "Nu există sezon activ";
            return;
        }

        String seasonId = seasons.get(0).getAsJsonObject().get("id").getAsString();
        JsonArray rows = getArray("/rest/v1/player_stats?select=category,points,tier,wins,losses&user_id=eq."
            + userId + "&season_id=eq." + seasonId);

        Map<String, CategoryStats> fresh = new HashMap<>();
        for (JsonElement element : rows) {
            JsonObject row = element.getAsJsonObject();
            String category = row.get("category").getAsString();
            String tier = row.has("tier") && !row.get("tier").isJsonNull() ? row.get("tier").getAsString() : "";
            fresh.put(category, new CategoryStats(
                tier,
                integer(row, "points"),
                integer(row, "wins"),
                integer(row, "losses")
            ));
        }
        categoryStats = Map.copyOf(fresh);
        syncStatus = "Sincronizat cu site-ul";
    }

    private static int integer(JsonObject object, String field) {
        JsonElement value = object.get(field);
        return value == null || value.isJsonNull() ? 0 : value.getAsInt();
    }

    private static JsonArray getArray(String path) throws Exception {
        HttpURLConnection connection = (HttpURLConnection) new URL(API + path).openConnection();
        connection.setRequestMethod("GET");
        connection.setConnectTimeout(5000);
        connection.setReadTimeout(5000);
        connection.setRequestProperty("apikey", PUBLIC_KEY);
        connection.setRequestProperty("Authorization", "Bearer " + PUBLIC_KEY);
        connection.setRequestProperty("Accept", "application/json");
        try {
            int status = connection.getResponseCode();
            InputStream stream = status >= 200 && status < 300 ? connection.getInputStream() : connection.getErrorStream();
            if (stream == null) throw new IllegalStateException("Supabase HTTP " + status);
            StringBuilder body = new StringBuilder();
            try (BufferedReader reader = new BufferedReader(new InputStreamReader(stream, StandardCharsets.UTF_8))) {
                String line;
                while ((line = reader.readLine()) != null) body.append(line);
            }
            if (status < 200 || status >= 300) throw new IllegalStateException("Supabase HTTP " + status);
            return JsonParser.parseString(body.toString()).getAsJsonArray();
        } finally {
            connection.disconnect();
        }
    }
}
