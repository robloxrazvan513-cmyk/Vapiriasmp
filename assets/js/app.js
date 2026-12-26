import { createClient } from "https://esm.sh/@supabase/supabase-js@2.90.1";
import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, SERVER_ADDRESS, DISCORD_INVITE } from "./config.js";
const $ = id => document.getElementById(id);
const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let supabase=null, user=null, staffRole=null;
const menuButton=$("menu"),navMenu=$("nav");
function closeMenu(){navMenu?.classList.remove("open");menuButton?.setAttribute("aria-expanded","false");}
menuButton?.addEventListener("click",()=>{const open=navMenu?.classList.toggle("open")||false;menuButton.setAttribute("aria-expanded",String(open));});
navMenu?.querySelectorAll("a").forEach(link=>link.addEventListener("click",closeMenu));
const sectionLinks=[...document.querySelectorAll('#nav a[href^="#"]')];
const sectionObserver=typeof IntersectionObserver!=="undefined"?new IntersectionObserver(entries=>{
 entries.forEach(entry=>{if(entry.isIntersecting){sectionLinks.forEach(link=>link.classList.toggle("active",link.getAttribute("href")==="#"+entry.target.id));}});
},{rootMargin:"-28% 0px -62% 0px",threshold:0}):null;
document.querySelectorAll("main section[id]").forEach(section=>sectionObserver?.observe(section));

document.addEventListener("keydown",event=>{if(event.key==="Escape")closeMenu();});
document.addEventListener("click",event=>{if(navMenu?.classList.contains("open")&&!navMenu.contains(event.target)&&!menuButton?.contains(event.target))closeMenu();});
let serverAddress=SERVER_ADDRESS, discordInvite=DISCORD_INVITE, serverName="Vapiria SMP", applicationFormUrl="";
function setServerUI(){
  if($("server-ip")) $("server-ip").textContent=serverAddress;
  if($("discord")) { $("discord").href=discordInvite||"#"; $("discord").textContent=discordInvite?"Intră pe Discord":"Discord — configurează linkul"; }
  const applyCard=$("external-apply-card"),applyLink=$("external-application-link");
  if(applyCard&&applyLink){const valid=applicationFormUrl.startsWith("https://")||applicationFormUrl.startsWith("http://");applyCard.hidden=!valid;if(valid)applyLink.href=applicationFormUrl;else applyLink.removeAttribute("href");}
  document.title=serverName+" | Minecraft SMP";
}
setServerUI();
$("copy-ip")?.addEventListener("click",async()=>{
 try{await navigator.clipboard.writeText(serverAddress);$("copy-ip").textContent="Copiat!";setTimeout(()=>$("copy-ip").textContent="Copiază IP",1500);}
 catch{$("copy-ip").textContent="Nu s-a putut copia";}
});
let rankingCategory="general";
const tierOrder={HT1:12,HT2:11,HT3:10,HT4:9,HT5:8,HT6:7,LT1:6,LT2:5,LT3:4,LT4:3,LT5:2,LT6:1};
async function loadRankings(){
 const host=$("rankings-list");if(!host||!supabase)return;
 host.textContent="Se încarcă clasamentul...";
 const {data:season,error:seasonError}=await supabase.from("seasons").select("id,name").eq("active",true).maybeSingle();
 if(seasonError){host.textContent="Sezonul nu s-a putut încărca.";return;}
 if(!season){host.textContent="Nu există un sezon activ.";return;}
 if(rankingCategory==="tiers"){
  const {data,error}=await supabase.from("player_stats").select("user_id,category,points,tier,wins,losses").eq("season_id",season.id).in("category",["sword","mace","tnt"]).not("tier","is",null).limit(500);
  if(error){host.textContent="Clasamentul HT/LT nu s-a putut încărca.";return;}
  const best=new Map();
  for(const p of data||[]){
   if(!tierOrder[p.tier])continue;
   const previous=best.get(p.user_id);
   if(!previous||tierOrder[p.tier]>tierOrder[previous.tier]||(tierOrder[p.tier]===tierOrder[previous.tier]&&Number(p.points)>Number(previous.points)))best.set(p.user_id,p);
  }
  const rows=[...best.values()].sort((a,b)=>tierOrder[b.tier]-tierOrder[a.tier]||Number(b.points)-Number(a.points));
  const ids=rows.map(p=>p.user_id);
  const {data:profiles}=ids.length?await supabase.from("profiles").select("id,minecraft_name").in("id",ids):{data:[]};
  const names=new Map((profiles||[]).map(p=>[p.id,p.minecraft_name]));
  host.innerHTML=rows.length?rows.map((p,i)=>'<div class="ranking-row"><b>#'+(i+1)+'</b><strong>'+esc(names.get(p.user_id)||"Player")+'</strong><span>'+esc(p.tier)+'</span><span>'+esc(p.category.toUpperCase())+'</span><small>'+Number(p.points||0)+' pct</small></div>').join(""):"Încă nu există tier-uri HT/LT aprobate. După ce staff-ul aprobă testul, jucătorul apare aici.";
  return;
 }
 const {data,error}=await supabase.from("player_stats").select("user_id,points,tier,wins,losses").eq("season_id",season.id).eq("category",rankingCategory).order("points",{ascending:false}).limit(50);
 if(error){host.textContent="Clasamentele nu s-au putut încărca.";return;}
 const ids=(data||[]).map(p=>p.user_id);const {data:profiles}=ids.length?await supabase.from("profiles").select("id,minecraft_name").in("id",ids):{data:[]};
 const names=new Map((profiles||[]).map(p=>[p.id,p.minecraft_name]));
 host.innerHTML=data.length?data.map((p,i)=>'<div class="ranking-row"><b>#'+(i+1)+'</b><strong>'+esc(names.get(p.user_id)||"Player")+'</strong><span>'+esc(p.tier||"—")+'</span><span>'+Number(p.points||0)+' pct</span><small>'+Number(p.wins||0)+'W / '+Number(p.losses||0)+'L</small></div>').join(""):"Încă nu există rezultate în această categorie.";
}
document.querySelectorAll(".tabs button").forEach((b,i)=>b.addEventListener("click",()=>{document.querySelectorAll(".tabs button").forEach(x=>x.classList.remove("active"));b.classList.add("active");rankingCategory=["general","mace","sword","tnt","tiers"][i]||"general";loadRankings();}));
async function loadAnnouncements(){
 const host=$("public-announcements"); if(!host||!supabase)return;
 const {data,error}=await supabase.from("announcements").select("id,title,body,created_at").eq("published",true).order("created_at",{ascending:false}).limit(8);
 if(error){host.textContent="Anunțurile nu s-au putut încărca.";return;}
 host.innerHTML=data.length?data.map(a=>`<article class="announcement-card"><small>${new Date(a.created_at).toLocaleString("ro-RO")}</small><h3>${esc(a.title)}</h3><p>${esc(a.body)}</p>${a.image_path?`<img class="announcement-image" src="${supabase.storage.from("vapiria-gallery").getPublicUrl(a.image_path).data.publicUrl}" alt="">`:""}</article>`).join(""):"Momentan nu există anunțuri.";
}
async function loadSettings(){
 if(!supabase)return;
 const {data}=await supabase.from("site_settings").select("key,value").eq("key","server").maybeSingle();
 if(data?.value){serverName=data.value.name||serverName;serverAddress=data.value.address||serverAddress;discordInvite=data.value.discord||discordInvite;applicationFormUrl=data.value.application_form_url||"";setServerUI();}
}
async function loadAdmin(){
 if(!user||!supabase)return;
 const {data:role}=await supabase.from("staff_roles").select("role").eq("user_id",user.id).maybeSingle();
 staffRole=role?.role||null;
 $("claim-founder").hidden=!!staffRole;
 $("admin-tools").hidden=!staffRole;
 if(staffRole){$("auth-state").textContent="Conectat ca "+(user.email||user.id)+" · rol: "+staffRole;await loadAdminRequests();await loadAdminAnnouncements();await loadAdminBans();await loadAdminTrials();await loadSettings();const {data:s}=await supabase.from("site_settings").select("value").eq("key","server").maybeSingle();if(s?.value){$("setting-name").value=s.value.name||serverName;$("setting-ip").value=s.value.address||serverAddress;$("setting-discord").value=s.value.discord||discordInvite;$("setting-application-form").value=s.value.application_form_url||"";}}
 else $("auth-state").textContent="Conectat: "+(user.email||user.id)+". Nu ai încă rol staff.";
}
async function loadAdminAnnouncements(){
 const host=$("admin-announcements");if(!host||!staffRole)return;
 const {data,error}=await supabase.from("announcements").select("id,title,body,published,image_path").order("created_at",{ascending:false}).limit(30);
 if(error){host.textContent=error.message;return;}
 host.innerHTML=data.length?data.map(a=>`<div class="request-row"><div><b>${esc(a.title)}</b><small>${a.published?"Publicat":"Ascuns"}</small></div><div class="request-actions"><button data-toggle="${a.id}" data-published="${a.published}">${a.published?"Ascunde":"Publică"}</button><button data-edit="${a.id}">Editează</button><button data-ann-delete="${a.id}">Șterge</button></div></div>`).join(""):"Nu există anunțuri.";
 host.querySelectorAll("[data-toggle]").forEach(b=>b.addEventListener("click",async()=>{const {error}=await supabase.from("announcements").update({published:b.dataset.published!=="true",updated_at:new Date().toISOString()}).eq("id",b.dataset.toggle);if(error)alert(error.message);else{await loadAdminAnnouncements();await loadAnnouncements();}}));
 host.querySelectorAll("[data-edit]").forEach(b=>b.addEventListener("click",async()=>{const a=data.find(x=>x.id===b.dataset.edit);if(!a)return;const title=prompt("Titlul anunțului:",a.title);if(title===null)return;const body=prompt("Mesajul anunțului:",a.body);if(body===null)return;const {error}=await supabase.from("announcements").update({title:title.trim(),body:body.trim(),updated_at:new Date().toISOString()}).eq("id",a.id);if(error)alert(error.message);else{await loadAdminAnnouncements();await loadAnnouncements();}}));
 host.querySelectorAll("[data-ann-delete]").forEach(b=>b.addEventListener("click",async()=>{if(!confirm("Ștergi definitiv anunțul?"))return;const a=data.find(x=>x.id===b.dataset.annDelete);const {error}=await supabase.from("announcements").delete().eq("id",b.dataset.annDelete);if(error)alert(error.message);else{if(a?.image_path)await supabase.storage.from("vapiria-gallery").remove([a.image_path]);await loadAdminAnnouncements();await loadAnnouncements();}}));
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
 $("login").textContent=user?"Deconectare Google":"Conectare Google";
 const profile=$("google-profile"),avatar=$("google-avatar"),name=$("google-name"),email=$("google-email");
 if(profile&&avatar&&name&&email){
  const meta=user?.user_metadata||{},picture=meta.avatar_url||meta.picture||"";
  profile.hidden=!user;
  name.textContent=user?(meta.full_name||meta.name||user.email?.split("@")[0]||"Cont Google"):"";
  email.textContent=user?.email||"";
  if(picture){avatar.src=picture;avatar.hidden=false;}else{avatar.removeAttribute("src");avatar.hidden=true;}
 }
}
if(!SUPABASE_URL.includes("YOUR-PROJECT")&&!SUPABASE_PUBLISHABLE_KEY.includes("YOUR_")){
 try{localStorage.removeItem("sb-yxypddzxzelntbdyqayd-auth-token");}catch{} supabase=createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY,{auth:{storage:window.sessionStorage,persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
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
 const presentation_message=$("presentation-message").value.trim();
 const {error}=await supabase.rpc("submit_whitelist_request",{p_code:code,p_minecraft_name:mc,p_presentation_message:presentation_message||null});
 $("apply-msg").textContent=error?error.message:"Cererea a fost trimisă pentru verificare.";
});
$("save-settings")?.addEventListener("click",async()=>{
 if(!staffRole)return;
 const value={name:$("setting-name").value.trim(),address:$("setting-ip").value.trim(),discord:$("setting-discord").value.trim(),application_form_url:$("setting-application-form").value.trim()};
 if(!value.name||!value.address)return $("settings-msg").textContent="Numele și IP-ul sunt obligatorii.";
 const {error}=await supabase.from("site_settings").upsert({key:"server",value,updated_by:user.id,updated_at:new Date().toISOString()});
 $("settings-msg").textContent=error?error.message:"Setările au fost salvate.";
 if(!error){serverName=value.name;serverAddress=value.address;discordInvite=value.discord;applicationFormUrl=value.application_form_url;setServerUI();}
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
 try{const response=await fetch("https://api.mcsrvstat.us/3/"+encodeURIComponent(serverAddress));const d=await response.json();$("status").textContent=d.online?"ONLINE":"OFFLINE";$("status").style.color=d.online?"#38e6a4":"#ff7185";$("online").textContent=d.online?d.players.online:"0";if($("online-count"))$("online-count").textContent=d.online?d.players.online:"0";$("slots").textContent=d.online?"Locuri disponibile: "+Math.max(0,d.players.max-d.players.online):"Locuri disponibile: —";$("players").textContent=d.online?"Server detectat":"Server oprit sau status indisponibil";}
 catch{$("status").textContent="Indisponibil";$("players").textContent="Serviciul de status nu a răspuns.";}
}
refreshStatus();setInterval(refreshStatus,60000);renderAuth();if(user)await loadAdmin();

$("create-code")?.addEventListener("click",async()=>{if(staffRole!=="founder")return $("code-msg").textContent="Doar Founder poate genera coduri.";const {data,error}=await supabase.rpc("create_registration_code",{p_expires_at:null});$("code-msg").textContent=error?error.message:"Cod nou (copiează-l acum): "+data;});


// Vapiria extended settings, applications and media administration
async function loadExtendedSettings(){
 if(!supabase)return;
 const {data}=await supabase.from("site_settings").select("key,value").in("key",["server_limits","season_config","rules"]);
 const map=new Map((data||[]).map(x=>[x.key,x.value]));
 const limit=map.get("server_limits")||{};
 const season=map.get("season_config")||{};
 const rules=map.get("rules")||{};
 if($("max-players"))$("max-players").textContent=limit.max_players||20;
 if($("season-name"))$("season-name").textContent=season.name||"01";
 if($("season-stat"))$("season-stat").textContent=season.name||"Sezonul 01";
 if($("season-countdown"))$("season-countdown").textContent=season.reset_at?"Resetare: "+new Date(season.reset_at).toLocaleString("ro-RO"):"Data resetării nu este setată.";
 if($("setting-max-players"))$("setting-max-players").value=limit.max_players||20;
 if($("setting-season-name"))$("setting-season-name").value=season.name||"Sezonul 01";
 if($("setting-season-reset")&&season.reset_at)$("setting-season-reset").value=new Date(season.reset_at).toISOString().slice(0,16);
 if($("setting-rules"))$("setting-rules").value=rules.text||"";
 if($("rules-content"))$("rules-content").textContent=rules.text||"Respectă jucătorii și staff-ul. Fără cheat-uri, exploit-uri, griefing sau hărțuire. Deciziile staff-ului se contestă prin canalul oficial Discord.";
}
const oldLoadSettings=loadSettings;
loadSettings=async()=>{await oldLoadSettings();await loadExtendedSettings();};
const oldLoadAdminRequests=loadAdminRequests;
loadAdminRequests=async()=>{
 const host=$("admin-requests");if(!host||!staffRole)return;
 const {data,error}=await supabase.from("whitelist_requests").select("id,minecraft_name,state,created_at,presentation_message").order("created_at",{ascending:false}).limit(100);
 if(error){host.textContent=error.message;return;}
 host.innerHTML=data.length?data.map(r=>`<div class="request-row"><div><b>${esc(r.minecraft_name)}</b><small>${esc(r.state)} · ${new Date(r.created_at).toLocaleDateString("ro-RO")}</small><p>${esc(r.presentation_message||"Fără mesaj de prezentare")}</p></div><div class="request-actions"><button data-review="approved" data-id="${r.id}">Aprobă</button><button data-review="rejected" data-id="${r.id}">Respinge</button><button data-delete="${r.id}">Șterge</button></div></div>`).join(""):"Nu există cereri.";
 host.querySelectorAll("[data-review]").forEach(b=>b.addEventListener("click",async()=>{const {error}=await supabase.from("whitelist_requests").update({state:b.dataset.review,reviewed_by:user.id,reviewed_at:new Date().toISOString()}).eq("id",b.dataset.id);if(error)alert(error.message);else await loadAdminRequests();}));
 host.querySelectorAll("[data-delete]").forEach(b=>b.addEventListener("click",async()=>{if(!confirm("Ștergi definitiv cererea?"))return;const {error}=await supabase.from("whitelist_requests").delete().eq("id",b.dataset.delete);if(error)alert(error.message);else await loadAdminRequests();}));
};
const oldSaveSettingsHandler=$("save-settings");
oldSaveSettingsHandler?.addEventListener("click",async()=>{
 if(!staffRole)return;
 const max_players=Math.max(1,Math.min(1000,Number($("setting-max-players").value)||20));
 const season={name:$("setting-season-name").value.trim()||"Sezonul 01",reset_at:$("setting-season-reset").value?new Date($("setting-season-reset").value).toISOString():null};
 const rules={text:$("setting-rules").value.trim()};
 const payload=[
 {key:"server_limits",value:{max_players},updated_by:user.id,updated_at:new Date().toISOString()},
 {key:"season_config",value:season,updated_by:user.id,updated_at:new Date().toISOString()},
 {key:"rules",value:rules,updated_by:user.id,updated_at:new Date().toISOString()}
 ];
 const {error}=await supabase.from("site_settings").upsert(payload);
 if(error)$("settings-msg").textContent="Eroare setări: "+error.message;
 else{$("settings-msg").textContent="Setările serverului, sezonului și regulamentului au fost salvate.";await loadExtendedSettings();}
});
const oldPublish=$("publish-announcement");
oldPublish?.addEventListener("click",async()=>{
 if(!staffRole)return;
 const title=$("announcement-title").value.trim(),body=$("announcement-body").value.trim(),file=$("announcement-image").files?.[0];
 if(!title||!body)return $("announcement-msg").textContent="Completează titlul și mesajul.";
 let image_path=null;
 if(file){
  if(!file.type.startsWith("image/")||file.size>5*1024*1024)return $("announcement-msg").textContent="Alege o imagine sub 5 MB.";
  image_path="announcements/"+crypto.randomUUID()+"-"+file.name.replace(/[^a-zA-Z0-9._-]/g,"_");
  const up=await supabase.storage.from("vapiria-gallery").upload(image_path,file,{upsert:false});
  if(up.error)return $("announcement-msg").textContent="Eroare imagine: "+up.error.message;
 }
 const {error}=await supabase.from("announcements").insert({title,body,published:true,created_by:user.id,image_path});
 $("announcement-msg").textContent=error?error.message:"Anunț publicat.";
 if(!error){$("announcement-title").value="";$("announcement-body").value="";$("announcement-image").value="";await loadAnnouncements();await loadAdminAnnouncements();}
});




async function searchPlayerSanctions(){
 const input=$("sanction-search-name"),summary=$("sanction-summary"),history=$("sanction-history");
 if(!input||!summary||!history||!staffRole)return;
 const name=input.value.trim();
 if(!/^[A-Za-z0-9_]{3,16}$/.test(name)){summary.textContent="Introdu un nume Minecraft valid (3–16 caractere).";history.innerHTML="";return;}
 summary.textContent="Se caută istoricul lui "+name+"…";history.innerHTML="";
 const [banResult,muteResult]=await Promise.all([
  supabase.from("bans").select("id,minecraft_name,reason,starts_at,expires_at,permanent").ilike("minecraft_name",name).order("starts_at",{ascending:false}).limit(100),
  supabase.from("mutes").select("id,minecraft_name,reason,starts_at,expires_at,permanent").ilike("minecraft_name",name).order("starts_at",{ascending:false}).limit(100)
 ]);
 if(banResult.error||muteResult.error){summary.textContent="Eroare la citirea istoricului: "+(banResult.error?.message||muteResult.error?.message);return;}
 const bans=banResult.data||[],mutes=muteResult.data||[];
 summary.innerHTML='<div class="sanction-stat"><strong>'+bans.length+'</strong><span>Banuri înregistrate</span></div><div class="sanction-stat"><strong>'+mutes.length+'</strong><span>Mute-uri înregistrate</span></div>';
 const entries=[...bans.map(x=>({...x,type:"BAN"})),...mutes.map(x=>({...x,type:"MUTE"}))].sort((a,b)=>new Date(b.starts_at)-new Date(a.starts_at));
 history.innerHTML=entries.length?entries.map(x=>{const expired=!x.permanent&&x.expires_at&&new Date(x.expires_at)<=new Date();return '<div class="sanction-entry"><div class="sanction-entry-head"><b>'+x.type+' · '+esc(x.minecraft_name)+'</b><button class="sanction-delete" type="button" data-delete-sanction="'+x.id+'" data-sanction-type="'+x.type.toLowerCase()+'">Șterge istoricul</button></div><small>Aplicat la: '+new Date(x.starts_at).toLocaleString("ro-RO")+'</small><small>Expiră: '+(x.permanent?"Permanent":(x.expires_at?new Date(x.expires_at).toLocaleString("ro-RO"):"Nespecificat"))+' · '+(expired?"Expirat":"Activ")+'</small><small>Motiv: '+esc(x.reason)+'</small></div>';}).join(""):"Nu există sancțiuni înregistrate pentru acest jucător.";
 history.querySelectorAll("[data-delete-sanction]").forEach(button=>button.addEventListener("click",async()=>{if(!staffRole)return;if(!confirm("Ștergi definitiv această sancțiune din istoricul jucătorului?"))return;const table=button.dataset.sanctionType==="ban"?"bans":"mutes";button.disabled=true;const {error}=await supabase.from(table).delete().eq("id",button.dataset.deleteSanction);if(error){alert("Nu s-a putut șterge sancțiunea: "+error.message);button.disabled=false;}else await searchPlayerSanctions();}));
}
$("search-sanctions")?.addEventListener("click",searchPlayerSanctions);
$("sanction-search-name")?.addEventListener("keydown",event=>{if(event.key==="Enter")searchPlayerSanctions();});
$("create-mute")?.addEventListener("click",async()=>{
 if(!staffRole)return;
 const minecraft_name=$("mute-player").value.trim(),reason=$("mute-reason").value.trim(),until=$("mute-until").value;
 if(!/^[A-Za-z0-9_]{3,16}$/.test(minecraft_name))return $("mute-msg").textContent="Introdu un nume Minecraft valid (3–16 caractere).";
 if(!reason)return $("mute-msg").textContent="Scrie motivul mute-ului.";
 const expires_at=until?new Date(until).toISOString():null;
 if(expires_at&&new Date(expires_at)<=new Date())return $("mute-msg").textContent="Data expirării trebuie să fie în viitor.";
 const {error}=await supabase.from("mutes").insert({minecraft_name,reason,moderator:user.id,expires_at,permanent:!expires_at,source:"website"});
 $("mute-msg").textContent=error?"Eroare: "+error.message:"Mute-ul a fost înregistrat în istoricul site-ului.";
 if(!error){$("mute-player").value="";$("mute-reason").value="";$("mute-until").value="";if($("sanction-search-name").value.trim().toLowerCase()===minecraft_name.toLowerCase())await searchPlayerSanctions();}
});

// Website ban management. This records sanctions in Supabase; it does not yet
// enforce bans inside Aternos until a server-side bridge/plugin is installed.
async function loadAdminBans(){
 const host=$("admin-bans"); if(!host||!staffRole)return;
 const {data,error}=await supabase.from("bans").select("id,minecraft_name,reason,starts_at,expires_at,permanent").order("starts_at",{ascending:false}).limit(100);
 if(error){host.textContent="Nu s-au putut încărca banurile: "+error.message;return;}
 host.innerHTML=data?.length?data.map(b=>{const expired=!b.permanent&&b.expires_at&&new Date(b.expires_at)<=new Date();return '<div class="request-row"><div><b>'+esc(b.minecraft_name)+'</b><small>'+(b.permanent?'Permanent':(b.expires_at?'Până la '+new Date(b.expires_at).toLocaleString('ro-RO'):'Fără expirare'))+' · '+(expired?'Expirat':'Activ')+'</small><p>'+esc(b.reason)+'</p></div><div class="request-actions"><button type="button" data-unban="'+b.id+'">Șterge banul</button></div></div>';}).join(""):"Nu există banuri înregistrate.";
 host.querySelectorAll("[data-unban]").forEach(button=>button.addEventListener("click",async()=>{if(!confirm("Ștergi această înregistrare de ban?"))return;const {error}=await supabase.from("bans").delete().eq("id",button.dataset.unban);if(error)alert("Eroare: "+error.message);else await loadAdminBans();}));
}
$("create-ban")?.addEventListener("click",async()=>{
 if(!staffRole)return;
 const minecraft_name=$("ban-player").value.trim(),reason=$("ban-reason").value.trim(),until=$("ban-until").value;
 if(!/^[A-Za-z0-9_]{3,16}$/.test(minecraft_name))return $("ban-msg").textContent="Introdu un nume Minecraft valid (3–16 caractere).";
 if(!reason)return $("ban-msg").textContent="Scrie motivul banului.";
 const expires_at=until?new Date(until).toISOString():null;
 if(expires_at&&new Date(expires_at)<=new Date())return $("ban-msg").textContent="Data expirării trebuie să fie în viitor.";
 const {error}=await supabase.from("bans").insert({minecraft_name,reason,moderator:user.id,expires_at,permanent:!expires_at,source:"website"});
 $("ban-msg").textContent=error?"Eroare: "+error.message:"Banul a fost salvat în panoul Vapiria.";
 if(!error){$("ban-player").value="";$("ban-reason").value="";$("ban-until").value="";await loadAdminBans();}
});

// Browser notifications: real-time announcements while this site is open.
let vapiriaServiceWorker = null;
let announcementChannel = null;
const notificationButton = $("enable-notifications");
const notificationStatus = $("notification-status");
function setNotificationUI(message){
 if(notificationStatus) notificationStatus.textContent=message;
 if(notificationButton){
  const granted=("Notification" in window)&&Notification.permission==="granted";
  notificationButton.textContent=granted?"✓ Notificările sunt active":"🔔 Activează notificările";
  notificationButton.disabled=("Notification" in window)&&Notification.permission==="denied";
 }
}
async function registerVapiriaWorker(){
 if(!("serviceWorker" in navigator)) return null;
 try{
  const reg=await navigator.serviceWorker.register("./sw.js");
  await navigator.serviceWorker.ready;
  vapiriaServiceWorker=reg;
  return reg;
 }catch(error){
  console.warn("Service worker indisponibil:",error);
  return null;
 }
}
async function showAnnouncementNotification(row){
 if(!("Notification" in window)||Notification.permission!=="granted")return;
 const reg=vapiriaServiceWorker||await registerVapiriaWorker();
 if(!reg)return;
 try{
  await reg.showNotification("Vapiria SMP · "+(row.title||"Anunț nou"),{
   body:String(row.body||"A fost publicat un anunț nou.").slice(0,180),
   icon:"./assets/vapiria-logo.svg",
   badge:"./assets/vapiria-logo.svg",
   tag:"vapiria-announcement-"+row.id,
   renotify:false,
   data:{url:location.origin+location.pathname+"#rules"}
  });
 }catch(error){console.warn("Notificarea nu a putut fi afișată:",error);}
}
function subscribeAnnouncementNotifications(){
 if(!supabase||!("Notification" in window)||Notification.permission!=="granted")return;
 if(announcementChannel)return;
 announcementChannel=supabase.channel("vapiria-public-announcements")
  .on("postgres_changes",{event:"INSERT",schema:"public",table:"announcements"},payload=>{
   const row=payload.new||{};
   if(row.published===true) showAnnouncementNotification(row);
  })
  .on("postgres_changes",{event:"UPDATE",schema:"public",table:"announcements"},payload=>{
   const row=payload.new||{},old=payload.old||{};
   if(row.published===true&&old.published!==true) showAnnouncementNotification(row);
  })
  .subscribe(status=>{
   if(status==="SUBSCRIBED")setNotificationUI("Notificările sunt active. Vei primi alerte pentru anunțuri noi cât timp Vapiria SMP este deschis în browser.");
   else if(status==="CHANNEL_ERROR"||status==="TIMED_OUT")setNotificationUI("Nu s-a putut conecta fluxul live. Reîncarcă pagina și încearcă din nou.");
  });
}
notificationButton?.addEventListener("click",async()=>{
 if(!("Notification" in window)){
  setNotificationUI("Browserul acesta nu acceptă notificări. Încearcă Chrome.");
  return;
 }
 if(!window.isSecureContext){
  setNotificationUI("Notificările necesită o conexiune HTTPS.");
  return;
 }
 if(Notification.permission==="denied"){
  setNotificationUI("Permisiunea este blocată în setările browserului. Permite notificările pentru acest site.");
  return;
 }
 const permission=Notification.permission==="granted"?"granted":await Notification.requestPermission();
 if(permission!=="granted"){
  setNotificationUI("Nu ai permis notificările. Le poți activa ulterior din setările browserului.");
  return;
 }
 await registerVapiriaWorker();
 localStorage.setItem("vapiria-notifications-enabled","true");
 subscribeAnnouncementNotifications();
 setNotificationUI("Permisiune acordată. Se conectează notificările live…");
});
if("Notification" in window&&Notification.permission==="granted"&&localStorage.getItem("vapiria-notifications-enabled")==="true"){
 registerVapiriaWorker().then(subscribeAnnouncementNotifications);
}else if(!("Notification" in window)){
 setNotificationUI("Browserul nu oferă suport pentru notificări.");
}else if(Notification.permission==="denied"){
 setNotificationUI("Notificările sunt blocate în setările browserului.");
}


// HT/LT competitive trials. The in-game tester is responsible for verifying every task.
const tierScoreMinimum={HT1:99,HT2:97,HT3:95,HT4:92,HT5:89,HT6:86,LT1:82,LT2:78,LT3:74,LT4:70,LT5:65,LT6:60};
function trialTaskList(category,tier){
 const series={
  LT6:"3 dueluri · minimum 2 victorii",LT5:"4 dueluri · minimum 3 victorii",
  LT4:"5 dueluri · minimum 3 victorii",LT3:"5 dueluri · minimum 4 victorii",
  LT2:"6 dueluri · minimum 4 victorii",LT1:"7 dueluri · minimum 5 victorii",
  HT6:"7 dueluri · minimum 6 victorii",HT5:"8 dueluri · minimum 6 victorii",
  HT4:"8 dueluri · minimum 7 victorii",HT3:"9 dueluri · minimum 8 victorii",
  HT2:"10 dueluri · minimum 8 victorii",HT1:"10 dueluri · minimum 9 victorii"
 }[tier]||"3 dueluri · minimum 2 victorii";
 const core=[
  "Seria oficială: "+series+" împotriva unui tester cu tier confirmat.",
  "Testerul verifică aim-ul, mișcarea, distanța, timing-ul și adaptarea la stilul adversarului.",
  "Fără autoclicker, macro-uri, cheat-uri, ajutor extern sau schimbarea kitului în timpul rundei.",
  "Orice abandon, intervenție externă sau încălcare a regulilor poate duce la respingerea testului."
 ];
 const specific={
  sword:["Demonstrează spacing și strafing constant; testerul verifică fiecare schimb de lovituri.","Câștigă runde atât în ofensivă, cât și după ce adversarul preia inițiativa."],
  mace:["Demonstrează timing corect la lovitura de Mace și controlul căderii în mai multe situații.","Execută minimum 3 reveniri/clutch-uri reușite fără să te elimini singur."],
  tnt:["Folosește TNT strategic și controlează knockback-ul fără auto-eliminări.","Câștigă minimum 3 runde prin poziționare și timing, nu prin spam la întâmplare."]
 };
 if(tier.startsWith("HT"))core.push("Probă HT: testerul schimbă tactica în timpul seriei; trebuie să te adaptezi fără pauză sau reroll.");
 if(tier==="HT1")core.push("Finală HT1: adversar HT1/HT2 confirmat, 9 din 10 victorii și minimum 99/100. Orice probă nevalidată înseamnă respingere.");
 return [...core,...(specific[category]||[])];
}
function renderTrialChallenge(){
 const host=$("trial-challenge");if(!host)return;
 const category=$("trial-category")?.value||"sword",tier=$("trial-tier")?.value||"LT6";
 const tasks=trialTaskList(category,tier),min=tierScoreMinimum[tier]||55;
 host.innerHTML='<b>Probe pentru '+esc(tier)+' · '+esc(category.toUpperCase())+'</b><p>Scor minim de aprobare: <strong>'+min+'/100</strong></p><ol>'+tasks.map(t=>'<li>'+esc(t)+'</li>').join("")+'</ol><small>Probele sunt confirmate manual de tester în joc. Formularul nu acordă tier.</small>';
}
$("trial-category")?.addEventListener("change",renderTrialChallenge);
$("trial-tier")?.addEventListener("change",renderTrialChallenge);
renderTrialChallenge();
$("submit-trial")?.addEventListener("click",async()=>{
 const msg=$("trial-msg");
 if(!supabase||!user){msg.textContent="Conectează-te cu Google înainte de a aplica.";return;}
 const minecraft_name=$("trial-mc-name").value.trim();
 const category=$("trial-category").value,tier=$("trial-tier").value,proof=$("trial-proof").value.trim();
 if(!/^[A-Za-z0-9_]{3,16}$/.test(minecraft_name)){msg.textContent="Numele Minecraft trebuie să aibă 3–16 caractere.";return;}
 const button=$("submit-trial");button.disabled=true;msg.textContent="Se trimite cererea...";
 const {error}=await supabase.from("pvp_trials").insert({user_id:user.id,minecraft_name,category,requested_tier:tier,proof});
 button.disabled=false;
 msg.textContent=error?(error.code==="23505"?"Ai deja un test în așteptare pentru această categorie.":error.message):"Cererea a fost trimisă. Așteaptă evaluarea unui tester Vapiria.";
 if(!error){$("trial-proof").value="";if(staffRole)await loadAdminTrials();}
});
async function loadAdminTrials(){
 const tierScoreMinimum={HT1:99,HT2:97,HT3:95,HT4:92,HT5:89,HT6:86,LT1:82,LT2:78,LT3:74,LT4:70,LT5:65,LT6:60};
 const host=$("admin-pvp-trials");if(!host||!staffRole||!supabase)return;
 const {data,error}=await supabase.from("pvp_trials").select("id,minecraft_name,category,requested_tier,proof,status,created_at,score,review_notes").order("created_at",{ascending:false}).limit(50);
 if(error){host.textContent="Nu s-au putut încărca testele: "+error.message;return;}
 const pending=(data||[]).filter(t=>t.status==="pending");
 host.innerHTML=pending.length?pending.map(t=>'<article class="request-row"><div><b>'+esc(t.minecraft_name)+' · '+esc(t.category.toUpperCase())+' · '+esc(t.requested_tier)+'</b><small>Trimis: '+new Date(t.created_at).toLocaleString("ro-RO")+'</small><p>'+esc(t.proof||"Fără dovadă atașată")+'</p><small>Scor minim: '+tierScoreMinimum[t.requested_tier]+'/100</small></div><div class="request-actions"><button type="button" data-trial-review="approve" data-id="'+t.id+'">Aprobă</button><button type="button" data-trial-review="reject" data-id="'+t.id+'">Respinge</button><button type="button" data-trial-delete="1" data-id="'+t.id+'">Șterge</button></div></article>').join(""):"Nu există teste în așteptare.";
 host.querySelectorAll("[data-trial-delete]").forEach(b=>b.addEventListener("click",async()=>{
  const trial=pending.find(t=>t.id===b.dataset.id);if(!trial)return;
  if(!confirm("Ștergi definitiv cererea de test pentru "+trial.minecraft_name+"?"))return;
  b.disabled=true;
  const {error:deleteError}=await supabase.from("pvp_trials").delete().eq("id",trial.id);
  if(deleteError){alert("Cererea nu a putut fi ștearsă: "+deleteError.message);b.disabled=false;return;}
  await loadAdminTrials();
 }));
 host.querySelectorAll("[data-trial-review]").forEach(b=>b.addEventListener("click",async()=>{
  const trial=pending.find(t=>t.id===b.dataset.id);if(!trial)return;
  const approve=b.dataset.trialReview==="approve";
  const scoreRaw=prompt("Scor acordat după verificarea probelor (0–100):",approve?String(tierScoreMinimum[trial.requested_tier]):"0");
  if(scoreRaw===null)return;
  const score=Number(scoreRaw);if(!Number.isInteger(score)||score<0||score>100){alert("Scor invalid. Introdu un număr între 0 și 100.");return;}
  const notes=prompt("Observații tester (opțional):","")??"";
  b.disabled=true;
  const {data:result,error:reviewError}=await supabase.rpc("review_pvp_trial",{p_trial_id:trial.id,p_approved:approve,p_score:score,p_notes:notes});
  if(reviewError){alert("Evaluarea nu a fost salvată: "+reviewError.message);b.disabled=false;return;}
  alert(approve?"Test aprobat. Tier-ul a fost actualizat în clasamentul sezonului.":"Test respins.");
  await loadAdminTrials();await loadRankings();
 }));
}
