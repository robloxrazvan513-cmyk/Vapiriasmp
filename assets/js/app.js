import { createClient } from "https://esm.sh/@supabase/supabase-js@2.90.1";
import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, SERVER_ADDRESS, DISCORD_INVITE } from "./config.js";
const $ = id => document.getElementById(id);
const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let supabase=null, user=null, staffRole=null;
$("menu")?.addEventListener("click",()=>$("nav").classList.toggle("open"));
let serverAddress=SERVER_ADDRESS, discordInvite=DISCORD_INVITE, serverName="Vapiria SMP";
function setServerUI(){
  if($("server-ip")) $("server-ip").textContent=serverAddress;
  if($("discord")) { $("discord").href=discordInvite||"#"; $("discord").textContent=discordInvite?"Intră pe Discord":"Discord — configurează linkul"; }
  document.title=serverName+" | Minecraft SMP";
}
setServerUI();
$("copy-ip")?.addEventListener("click",async()=>{
 try{await navigator.clipboard.writeText(serverAddress);$("copy-ip").textContent="Copiat!";setTimeout(()=>$("copy-ip").textContent="Copiază IP",1500);}
 catch{$("copy-ip").textContent="Nu s-a putut copia";}
});
let rankingCategory="general";
async function loadRankings(){
 const host=$("rankings-list");if(!host||!supabase)return;
 const {data:season}=await supabase.from("seasons").select("id,name").eq("active",true).maybeSingle();
 if(!season){host.textContent="Nu există un sezon activ.";return;}
 const {data,error}=await supabase.from("player_stats").select("user_id,points,tier,wins,losses").eq("season_id",season.id).eq("category",rankingCategory).order("points",{ascending:false}).limit(50);
 if(error){host.textContent="Clasamentele nu s-au putut încărca.";return;}
 const ids=(data||[]).map(p=>p.user_id);const {data:profiles}=ids.length?await supabase.from("profiles").select("id,minecraft_name").in("id",ids):{data:[]};
 const names=new Map((profiles||[]).map(p=>[p.id,p.minecraft_name]));
 host.innerHTML=data.length?data.map((p,i)=>`<div class="ranking-row"><b>#${i+1}</b><strong>${esc(names.get(p.user_id)||"Player")}</strong><span>${esc(p.tier||"—")}</span><span>${p.points} pct</span><small>${p.wins}W / ${p.losses}L</small></div>`).join(""):"Încă nu există rezultate în această categorie.";
}
$("tabs")?.querySelectorAll("button");
document.querySelectorAll(".tabs button").forEach((b,i)=>b.addEventListener("click",()=>{document.querySelectorAll(".tabs button").forEach(x=>x.classList.remove("active"));b.classList.add("active");rankingCategory=["general","mace","sword","tnt","general"][i]||"general";loadRankings();}));
async function loadAnnouncements(){
 const host=$("public-announcements"); if(!host||!supabase)return;
 const {data,error}=await supabase.from("announcements").select("id,title,body,created_at").eq("published",true).order("created_at",{ascending:false}).limit(8);
 if(error){host.textContent="Anunțurile nu s-au putut încărca.";return;}
 host.innerHTML=data.length?data.map(a=>`<article class="announcement-card"><small>${new Date(a.created_at).toLocaleString("ro-RO")}</small><h3>${esc(a.title)}</h3><p>${esc(a.body)}</p></article>`).join(""):"Momentan nu există anunțuri.";
}
async function loadSettings(){
 if(!supabase)return;
 const {data}=await supabase.from("site_settings").select("key,value").eq("key","server").maybeSingle();
 if(data?.value){serverName=data.value.name||serverName;serverAddress=data.value.address||serverAddress;discordInvite=data.value.discord||discordInvite;setServerUI();}
}
async function loadAdmin(){
 if(!user||!supabase)return;
 const {data:role}=await supabase.from("staff_roles").select("role").eq("user_id",user.id).maybeSingle();
 staffRole=role?.role||null;
 $("claim-founder").hidden=!!staffRole;
 $("admin-tools").hidden=!staffRole;
 if(staffRole){$("auth-state").textContent="Conectat ca "+(user.email||user.id)+" · rol: "+staffRole;await loadAdminRequests();await loadAdminAnnouncements();await loadSettings();const {data:s}=await supabase.from("site_settings").select("value").eq("key","server").maybeSingle();if(s?.value){$("setting-name").value=s.value.name||serverName;$("setting-ip").value=s.value.address||serverAddress;$("setting-discord").value=s.value.discord||discordInvite;}}
 else $("auth-state").textContent="Conectat: "+(user.email||user.id)+". Nu ai încă rol staff.";
}
async function loadAdminAnnouncements(){
 const host=$("admin-announcements");if(!host||!staffRole)return;
 const {data,error}=await supabase.from("announcements").select("id,title,published").order("created_at",{ascending:false}).limit(30);
 if(error){host.textContent=error.message;return;}
 host.innerHTML=data.length?data.map(a=>`<div class="request-row"><div><b>${esc(a.title)}</b><small>${a.published?"Publicat":"Ascuns"}</small></div><button data-ann-delete="${a.id}">Șterge</button></div>`).join(""):"Nu există anunțuri.";
 host.querySelectorAll("[data-ann-delete]").forEach(b=>b.addEventListener("click",async()=>{if(!confirm("Ștergi anunțul?"))return;const {error}=await supabase.from("announcements").delete().eq("id",b.dataset.annDelete);if(error)alert(error.message);else{await loadAdminAnnouncements();await loadAnnouncements();}}));
}
async function loadAdminRequests(){
 const host=$("admin-requests");if(!host||!staffRole)return;
 const {data,error}=await supabase.from("whitelist_requests").select("id,minecraft_name,state,created_at").order("created_at",{ascending:false}).limit(100);
 if(error){host.textContent=error.message;return;}
 host.innerHTML=data.length?data.map(r=>`<div class="request-row"><div><b>${esc(r.minecraft_name)}</b><small>${esc(r.state)} · ${new Date(r.created_at).toLocaleDateString("ro-RO")}</small></div><div class="request-actions"><button data-review="approved" data-id="${r.id}">Aprobă</button><button data-review="rejected" data-id="${r.id}">Respinge</button><button data-delete="${r.id}">Șterge</button></div></div>`).join(""):"Nu există cereri.";
 host.querySelectorAll("[data-review]").forEach(b=>b.addEventListener("click",async()=>{const {error}=await supabase.from("whitelist_requests").update({state:b.dataset.review,reviewed_by:user.id,reviewed_at:new Date().toISOString()}).eq("id",b.dataset.id);if(error)alert(error.message);else loadAdminRequests();}));
 host.querySelectorAll("[data-delete]").forEach(b=>b.addEventListener("click",async()=>{if(!confirm("Ștergi definitiv această cerere?"))return;const {error}=await supabase.from("whitelist_requests").delete().eq("id",b.dataset.delete);if(error)alert(error.message);else loadAdminRequests();}));
}
function renderAuth(){
 $("login").textContent=user?(user.user_metadata?.full_name||user.email||"Cont conectat")+" · Ieșire":"Conectare Google";
}
if(!SUPABASE_URL.includes("YOUR-PROJECT")&&!SUPABASE_PUBLISHABLE_KEY.includes("YOUR_")){
 supabase=createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY);
 const {data}=await supabase.auth.getSession();user=data.session?.user||null;
 supabase.auth.onAuthStateChange((_event,session)=>{user=session?.user||null;staffRole=null;renderAuth();loadAdmin();loadAnnouncements();loadRankings();});
 await loadSettings();await loadAnnouncements();await loadRankings();
}else{$("auth-state").textContent="Configurația Supabase lipsește.";}
$("login")?.addEventListener("click",async()=>{
 if(!supabase)return alert("Supabase nu este configurat.");
 if(user){await supabase.auth.signOut();return;}
 const {error}=await supabase.auth.signInWithOAuth({provider:"google",options:{redirectTo:location.href}});
 if(error)alert("Autentificarea Google nu este activată încă în Supabase: "+error.message);
});
$("claim-founder")?.addEventListener("click",async()=>{
 if(!user)return alert("Conectează-te mai întâi.");
 const {data,error}=await supabase.rpc("claim_founder_if_unclaimed");
 if(error)alert(error.message);else if(data){alert("Rolul Founder a fost activat pentru primul cont!");await loadAdmin();}else alert("Rolul Founder a fost deja revendicat de alt cont.");
});
$("apply")?.addEventListener("click",async()=>{
 if(!supabase||!user)return $("apply-msg").textContent="Conectează-te cu Google înainte de a trimite cererea.";
 const code=$("reg-code").value.trim(),mc=$("mc-name").value.trim();
 if(!code||!/^[A-Za-z0-9_]{3,16}$/.test(mc))return $("apply-msg").textContent="Completează codul și un nume Minecraft valid (3–16 caractere).";
 const {error}=await supabase.rpc("submit_whitelist_request",{p_code:code,p_minecraft_name:mc});
 $("apply-msg").textContent=error?error.message:"Cererea a fost trimisă pentru verificare.";
});
$("save-settings")?.addEventListener("click",async()=>{
 if(!staffRole)return;
 const value={name:$("setting-name").value.trim(),address:$("setting-ip").value.trim(),discord:$("setting-discord").value.trim()};
 if(!value.name||!value.address)return $("settings-msg").textContent="Numele și IP-ul sunt obligatorii.";
 const {error}=await supabase.from("site_settings").upsert({key:"server",value,updated_by:user.id,updated_at:new Date().toISOString()});
 $("settings-msg").textContent=error?error.message:"Setările au fost salvate.";
 if(!error){serverName=value.name;serverAddress=value.address;discordInvite=value.discord;setServerUI();}
});
$("publish-announcement")?.addEventListener("click",async()=>{
 if(!staffRole)return;
 const title=$("announcement-title").value.trim(),body=$("announcement-body").value.trim();
 if(!title||!body)return $("announcement-msg").textContent="Completează titlul și mesajul.";
 const {error}=await supabase.from("announcements").insert({title,body,published:true,created_by:user.id});
 $("announcement-msg").textContent=error?error.message:"Anunț publicat.";
 if(!error){$("announcement-title").value="";$("announcement-body").value="";await loadAnnouncements();}
});
async function refreshStatus(){
 try{const response=await fetch("https://api.mcsrvstat.us/3/"+encodeURIComponent(serverAddress));const d=await response.json();$("status").textContent=d.online?"ONLINE":"OFFLINE";$("status").style.color=d.online?"#38e6a4":"#ff7185";$("online").textContent=d.online?d.players.online:"0";$("slots").textContent=d.online?Math.max(0,d.players.max-d.players.online):"—";$("players").textContent=d.online?"Server detectat":"Server oprit sau status indisponibil";}
 catch{$("status").textContent="Indisponibil";$("players").textContent="Serviciul de status nu a răspuns.";}
}
refreshStatus();setInterval(refreshStatus,60000);renderAuth();if(user)await loadAdmin();

$("create-code")?.addEventListener("click",async()=>{if(staffRole!=="founder")return $("code-msg").textContent="Doar Founder poate genera coduri.";const {data,error}=await supabase.rpc("create_registration_code",{p_expires_at:null});$("code-msg").textContent=error?error.message:"Cod nou (copiează-l acum): "+data;});
