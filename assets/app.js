import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "https://yxypddzxzelntbdyqayd.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_4Eg6bcHdNAbUlGsnoXnihg_xSXYBCqL";
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

let user = null;
let role = "Helper";
let questions = [];
const $ = (id) => document.getElementById(id);
const show = (id) => $(id)?.classList.remove("hidden");
const hide = (id) => $(id)?.classList.add("hidden");
const defaults = {
  Helper: [
    ["Cum gestionezi un conflict între doi jucători?", ["Ascult ambele părți, verific dovezile și rămân calm.", "Țin partea prietenului meu.", "Îi jignesc pe amândoi."], 0],
    ["Ce înseamnă respectarea regulamentului?", ["Regulile se aplică tuturor, fără favoritisme.", "Pot face excepții pentru prieteni.", "Le respect doar când sunt online adminii."], 0],
    ["Ce faci dacă nu știi cum să rezolvi o problemă?", ["Cer ajutor unui superior și nu inventez reguli.", "Dau o sancțiune la întâmplare.", "Ignor jucătorul."], 0],
    ["Cât timp poți fi activ zilnic?", ["Sub 1 oră", "1–3 ore", "3–5 ore", "Peste 5 ore"], 1]
  ],
  Staff: [
    ["Cum gestionezi o decizie contestată?", ["Verific logurile/dovezile și explic decizia calm.", "Șterg mesajele criticilor.", "Îmi folosesc gradul ca argument."], 0],
    ["Cum protejezi datele și informațiile interne?", ["Nu divulg informații și respect permisiunile.", "Trimit parole colegilor.", "Public conversații private."], 0],
    ["Cum reacționezi la un abuz de autoritate?", ["Documentez și raportez conform procedurii.", "Îl ascund.", "Îl imit."], 0],
    ["Ce înseamnă să fii imparțial?", ["Aplic aceleași reguli tuturor.", "Favorizez prietenii.", "Decid după popularitate."], 0]
  ]
};

function esc(value = "") {
  return String(value).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[c]);
}
function message(text) {
  $("authMessage").textContent = text;
}
function loadQuestions() {
  questions = defaults[role].map((q, i) => ({ id: "local" + i, prompt: q[0], options: q[1], correctIndex: q[2] }));
  $("roleTitle").textContent = role;
  $("questionList").innerHTML = questions.map((q, i) =>
    '<div class="question"><p>' + (i + 1) + ". " + esc(q.prompt) + '</p><div class="answers">' +
    q.options.map((a, j) => '<label><input type="radio" name="q' + i + '" value="' + j + '"> ' + esc(a) + "</label>").join("") +
    "</div></div>"
  ).join("");
}

document.querySelectorAll(".role").forEach((button) => {
  button.addEventListener("click", () => {
    role = button.dataset.role;
    document.querySelectorAll(".role").forEach((item) => item.classList.toggle("selected", item === button));
    loadQuestions();
    $("apply").scrollIntoView({ behavior: "smooth" });
  });
});
loadQuestions();

$("emailBtn").addEventListener("click", () => show("emailFields"));
$("googleBtn").addEventListener("click", async () => {
  message("Se deschide autentificarea Google…");
  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: window.location.origin + window.location.pathname }
  });
  if (error) message("Nu s-a putut porni autentificarea Google: " + error.message);
});
$("signInBtn").addEventListener("click", async () => {
  const { error } = await supabase.auth.signInWithPassword({
    email: $("authEmail").value.trim(),
    password: $("authPassword").value
  });
  if (error) message("Conectare eșuată: " + error.message);
});
$("signUpBtn").addEventListener("click", async () => {
  const { data, error } = await supabase.auth.signUp({
    email: $("authEmail").value.trim(),
    password: $("authPassword").value
  });
  if (error) return message("Înregistrare eșuată: " + error.message);
  if (!data.session) message("Cont creat. Verifică emailul și confirmă adresa, apoi conectează-te.");
  else message("Cont creat cu succes.");
});

$("toDetails").addEventListener("click", () => {
  if (!user) return message("Autentifică-te mai întâi.");
  const minecraft = $("minecraft").value.trim();
  if (!/^[A-Za-z0-9_]{3,16}$/.test(minecraft)) return message("Numele Minecraft trebuie să aibă 3–16 caractere: litere, cifre sau _.");
  if (!$("humanCheck").checked) return message("Completează verificarea anti-bot.");
  if (questions.some((q, i) => !document.querySelector('input[name="q' + i + '"]:checked'))) return message("Răspunde la toate întrebările.");
  hide("stepQuiz");
  show("stepDetails");
  $("stepLabel").textContent = "PASUL 3 DIN 3";
  $("progress").style.width = "100%";
});

$("submitApp").addEventListener("click", async () => {
  if (!user) return $("submitMessage").textContent = "Sesiunea a expirat. Conectează-te din nou.";
  const required = ["fullName", "discord", "contactEmail", "motivation"];
  if (required.some((id) => !$(id).value.trim())) return $("submitMessage").textContent = "Completează toate câmpurile obligatorii.";
  const answers = questions.map((q, i) => Number(document.querySelector('input[name="q' + i + '"]:checked').value));
  const correct = answers.filter((answer, i) => answer === questions[i].correctIndex).length;
  const payload = {
    user_id: user.id,
    category: role,
    minecraft_name: $("minecraft").value.trim(),
    full_name: $("fullName").value.trim(),
    discord: $("discord").value.trim(),
    contact_email: $("contactEmail").value.trim(),
    experience: $("experience").value.trim(),
    motivation: $("motivation").value.trim(),
    answers: questions.map((q, i) => ({ question: q.prompt, selected: q.options[answers[i]], correct: answers[i] === q.correctIndex })),
    correct_count: correct,
    incorrect_count: questions.length - correct,
    score: Math.round(correct / questions.length * 100)
  };
  $("submitApp").disabled = true;
  $("submitMessage").textContent = "Se trimite aplicația…";
  const { error } = await supabase.from("staff_applications").insert(payload);
  $("submitApp").disabled = false;
  if (error) {
    $("submitMessage").textContent = "Nu am putut trimite aplicația: " + error.message;
    return;
  }
  $("submitMessage").textContent = "Aplicația a fost trimisă cu succes! Poți urmări statusul în cont.";
  await loadStatus();
});

$("refreshStatus").addEventListener("click", loadStatus);
async function loadStatus() {
  if (!user) return;
  const { data, error } = await supabase.from("staff_applications")
    .select("category,score,correct_count,incorrect_count,status,admin_note,created_at")
    .eq("user_id", user.id).order("created_at", { ascending: false }).limit(1);
  if (error) {
    $("statusText").textContent = "Nu s-a putut încărca statusul: " + error.message;
    return;
  }
  if (!data?.length) {
    $("statusTitle").textContent = "Nu ai trimis încă o aplicație";
    $("statusText").textContent = "Completează formularul pentru a începe.";
    return;
  }
  const app = data[0];
  $("statusTitle").textContent = app.status === "approved" ? "APROBATĂ — EȘTI CHEMAT LA INTERVIU" : app.status === "rejected" ? "RESPINSĂ" : "ÎN AȘTEPTARE";
  $("statusText").textContent = "Categoria " + app.category + " • Scor " + app.score + "% • " + app.correct_count + " corecte / " + app.incorrect_count + " greșite" + (app.admin_note ? " • Mesaj: " + app.admin_note : "");
}

async function isStaff() {
  const { data, error } = await supabase.from("staff_roles").select("role").eq("user_id", user.id).maybeSingle();
  if (error) return false;
  return !!data && ["founder", "co_founder", "admin", "moderator", "helper", "developer"].includes(data.role);
}
async function renderAdmin() {
  const admin = $("adminContent");
  admin.textContent = "Se încarcă aplicațiile…";
  const { data, error } = await supabase.from("staff_applications")
    .select("id,category,minecraft_name,full_name,discord,contact_email,experience,motivation,score,correct_count,incorrect_count,status,admin_note,created_at")
    .order("created_at", { ascending: false });
  if (error) {
    admin.textContent = "Eroare la încărcarea aplicațiilor: " + error.message;
    return;
  }
  admin.innerHTML = data?.map((app) =>
    '<article class="application-card"><b>' + esc(app.full_name) + " — " + esc(app.minecraft_name) + '</b><p>' +
    esc(app.category) + " • " + esc(app.contact_email) + " • Discord: " + esc(app.discord) + '</p><p>Scor: ' +
    app.score + "% (" + app.correct_count + " corecte / " + app.incorrect_count + " greșite) • Status: " + esc(app.status) +
    '</p><p>Experiență: ' + esc(app.experience) + '</p><p>Motivație: ' + esc(app.motivation) +
    '</p><label>Notă pentru candidat<textarea data-note="' + app.id + '">' + esc(app.admin_note || "") +
    '</textarea></label><button class="subtle" data-action="approved" data-id="' + app.id + '">Aprobă</button>' +
    '<button class="subtle" data-action="rejected" data-id="' + app.id + '">Respinge</button>' +
    '<button class="subtle" data-action="delete" data-id="' + app.id + '">Șterge</button></article>'
  ).join("") || "Nu există aplicații.";
  admin.querySelectorAll("button[data-action]").forEach((button) => button.addEventListener("click", async () => {
    const id = button.dataset.id;
    if (button.dataset.action === "delete") {
      if (!confirm("Ștergi definitiv aplicația?")) return;
      const { error: deleteError } = await supabase.from("staff_applications").delete().eq("id", id);
      if (deleteError) alert("Eroare: " + deleteError.message);
    } else {
      const note = admin.querySelector('textarea[data-note="' + id + '"]')?.value || "";
      const { error: updateError } = await supabase.from("staff_applications").update({
        status: button.dataset.action, admin_note: note, reviewed_by: user.id, reviewed_at: new Date().toISOString(), updated_at: new Date().toISOString()
      }).eq("id", id);
      if (updateError) alert("Eroare: " + updateError.message);
    }
    await renderAdmin();
    await loadStatus();
  }));
}

document.querySelectorAll(".admin-tabs button").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".admin-tabs button").forEach((item) => item.classList.toggle("selected", item === button));
    if (button.dataset.tab === "applications") renderAdmin();
    else $("adminContent").textContent = "Întrebările sunt momentan configurate în site. Administrarea lor din panou va fi adăugată separat.";
  });
});

async function syncAuth(session) {
  user = session?.user || null;
  if (!user) {
    $("authOpen").textContent = "Conectare";
    show("stepAuth"); hide("stepQuiz"); hide("stepDetails"); hide("admin");
    $("authMessage").textContent = "";
    return;
  }
  $("authOpen").textContent = "Deconectare";
  $("authMessage").textContent = "Conectat: " + (user.email || user.user_metadata?.full_name || "cont Google");
  hide("stepAuth"); show("stepQuiz");
  $("stepLabel").textContent = "PASUL 2 DIN 3";
  $("progress").style.width = "66%";
  $("fullName").value = user.user_metadata?.full_name || user.user_metadata?.name || "";
  $("contactEmail").value = user.email || "";
  await loadStatus();
  if (await isStaff()) {
    show("admin");
    await renderAdmin();
  } else hide("admin");
}
supabase.auth.onAuthStateChange((_event, session) => {
  queueMicrotask(() => syncAuth(session));
});
const { data: { session } } = await supabase.auth.getSession();
await syncAuth(session);

$("authOpen").addEventListener("click", async () => {
  if (user) {
    await supabase.auth.signOut();
  } else {
    $("apply").scrollIntoView({ behavior: "smooth" });
    show("stepAuth");
  }
});
$("closeModal")?.addEventListener("click", () => $("authModal").classList.add("hidden"));
$("modalGo")?.addEventListener("click", () => $("authModal").classList.add("hidden"));
$("menuBtn").addEventListener("click", () => document.querySelector("nav").classList.toggle("mobile-open"));
