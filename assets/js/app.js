import { createClient } from "https://esm.sh/@supabase/supabase-js@2.90.1";
import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, SERVER_ADDRESS, DISCORD_INVITE } from "./config.js";
const $ = (id) => document.getElementById(id);
$("server-ip").textContent = SERVER_ADDRESS;
$("discord").href = DISCORD_INVITE || "#";
$("menu").addEventListener("click", () => $("nav").classList.toggle("open"));
$("copy-ip").addEventListener("click", async () => { try { await navigator.clipboard.writeText(SERVER_ADDRESS); $("copy-ip").textContent = "Copiat!"; setTimeout(()=>$("copy-ip").textContent="Copiază IP",1500); } catch { $("copy-ip").textContent="Nu s-a putut copia"; }});
let supabase = null, user = null;
if (!SUPABASE_URL.includes("YOUR-PROJECT") && !SUPABASE_PUBLISHABLE_KEY.includes("YOUR_")) {
  supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
  const { data } = await supabase.auth.getSession(); user = data.session?.user || null;
  supabase.auth.onAuthStateChange((_event, session) => { user = session?.user || null; renderAuth(); });
} else { $("auth-state").textContent = "Configurează assets/js/config.js pentru a activa autentificarea."; }
function renderAuth(){ $("login").textContent = user ? (user.user_metadata?.full_name || user.email || "Cont conectat") : "Conectare Google"; $("auth-state").textContent = user ? "Conectat: " + (user.email || user.id) : "Neconectat."; }
$("login").addEventListener("click", async () => { if (!supabase) return alert("Configurează mai întâi Supabase în assets/js/config.js."); if (user) { await supabase.auth.signOut(); return; } const { error } = await supabase.auth.signInWithOAuth({provider:"google",options:{redirectTo:location.href}}); if(error) alert(error.message); });
$("apply").addEventListener("click", async () => { if (!supabase || !user) return $("apply-msg").textContent = "Conectează-te cu Google și configurează Supabase."; const code=$("reg-code").value.trim(), mc=$("mc-name").value.trim(); if(!code || !/^[A-Za-z0-9_]{3,16}$/.test(mc)) return $("apply-msg").textContent="Completează codul și un nume Minecraft valid (3–16 caractere)."; const {error}=await supabase.rpc("submit_whitelist_request",{p_code:code,p_minecraft_name:mc}); $("apply-msg").textContent=error ? error.message : "Cererea a fost trimisă pentru verificare."; });
async function refreshStatus(){ try { const r=await fetch("https://api.mcsrvstat.us/3/"+encodeURIComponent(SERVER_ADDRESS)); const d=await r.json(); $("status").textContent=d.online?"ONLINE":"OFFLINE"; $("status").style.color=d.online?"#38e6a4":"#ff7185"; $("online").textContent=d.online?d.players.online:"0"; $("slots").textContent=d.online?Math.max(0,d.players.max-d.players.online):"—"; $("players").textContent=d.online?"Server detectat":"Server oprit sau status indisponibil"; } catch { $("status").textContent="Indisponibil"; $("players").textContent="Serviciul de status nu a răspuns."; }}
refreshStatus(); setInterval(refreshStatus,60000); renderAuth();