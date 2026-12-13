import { makePass, checkPass, unlocked, unlock, lock } from "./auth.js";
import { kids, MAX_KIDS } from "./profile.js";

const $ = (s, r = document) => r.querySelector(s);
const get = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const set = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const shuffle = (a) => a.map((v) => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const today = () => new Date().toLocaleDateString("sv-SE");

let words = [];
const QN = 5;
let qz = null;

/* ---------- quiz ---------- */

function startQuiz() {
  qz = { i: 0, score: 0, list: shuffle(words).slice(0, QN) };
  renderQ();
}

function renderQ() {
  const box = $("#quiz-box");
  if (qz.i >= qz.list.length) return renderResult();
  const w = qz.list[qz.i];
  const emojiFirst = qz.i % 2 === 0;
  const choices = shuffle([w, ...shuffle(words.filter((x) => x.id !== w.id)).slice(0, 3)]);
  box.innerHTML = `
    <div class="quiz-head"><span>Su'aal ${qz.i + 1}/${qz.list.length}</span><span>${qz.score} ✓</span></div>
    <div class="q-prompt">
      ${emojiFirst
        ? `<div class="emoji">${w.emoji}</div><p class="muted">Erayga Soomaaliga ah?</p>`
        : `<div class="w">${esc(w.so)}</div><p class="muted">Sawirka saxda ah?</p>`}
    </div>
    <div class="q-opts ${emojiFirst ? "" : "emoji-opts"}">
      ${choices.map((c) => `<button class="q-opt" data-id="${c.id}" aria-label="${esc(c.so)}">${emojiFirst ? esc(c.so) : c.emoji}</button>`).join("")}
    </div>
    <p class="q-fb muted" id="q-fb"></p>`;
  box.querySelectorAll(".q-opt").forEach((b) => (b.onclick = () => answer(b, w)));
}

function answer(btn, w) {
  if (btn.disabled) return;
  const ok = btn.dataset.id === w.id;
  if (ok) qz.score++;
  document.querySelectorAll(".q-opt").forEach((b) => {
    b.disabled = true;
    if (b.dataset.id === w.id) b.classList.add("ok");
  });
  if (!ok) btn.classList.add("bad");
  $("#q-fb").textContent = ok ? "Sax! 🎉" : `Jawaabta saxda ah: ${w.so} (${w.en})`;
  setTimeout(() => { qz.i++; renderQ(); }, ok ? 700 : 1250);
}

function renderResult() {
  const { score: s, list } = qz;
  const n = list.length;
  const msg = s >= 4 ? "Aad baad u fiican tahay! 🎉" : s >= 2 ? "Horumar wanaagsan 👍" : "Waa bilow fiican — casharrada ayaa kaa caawinaya 💪";
  const logged = !!get("baro.parent")?.pass;
  $("#quiz-box").innerHTML = `
    <div class="card flat center">
      <div class="word">${s}/${n}</div>
      <p class="muted">${msg}</p>
    </div>
    <div class="cta">
      <a class="btn primary" href="#join">${logged ? "Waalidka: natiijada fur" : "Waalidka: geli / samee account"}</a>
      <button class="btn" id="q-again" type="button">Dib u celi</button>
    </div>
    <p class="muted center">Tallaabada xigta: waalidku wuxuu galaa <strong>username + password</strong>.</p>`;
  $("#q-again").onclick = startQuiz;
  set("baro.quiz", { score: s, n, date: today() });
}

/* ---------- kaaliyaha ---------- */

const COACH = [
  { q: "Sidee ilmaha u bilaabaa?", k: ["bilaab", "bilow", "sidee", "ilmo", "caruur"], a: "1) Quiz-ga 5 su'aal ku tijaabi. 2) Waalidku samee username + password. 3) Maalin kasta 10 daqiiqo cashar." },
  { q: "Intee in le'eg maalintii?", k: ["waqti", "daqiiqo", "maalintii", "intee", "muddo"], a: "10 daqiiqo maalintii waa ku filan yahay. Waqti gaaban oo maalin kasta ka fiican hal saac toddobaadkii." },
  { q: "Ma bilaash baa?", k: ["bilaash", "lacag", "qiimo", "free", "cashar"], a: "Haa, bilaash. Koodhku waa MIT, xogta waxay ku kaydsan tahay qalabkaaga, server ma jiro." },
  { q: "Ma offline ayuu shaqeeyaa?", k: ["offline", "internet", "xiriir", "data"], a: "Haa. Markii hore la soo raro ama la rakibo, casharrada iyo codku way sii shaqeeyaan offline." },
  { q: "Sidee loo rakibaa?", k: ["rakib", "install", "home screen", "app store", "telefoon"], a: "Android: Menu ⋮ → Add to Home screen. iPhone: Share → Add to Home Screen. Desktop: address bar → Install." },
  { q: "Maay ma barayaa?", k: ["maay", "lahjad", "dialect"], a: "Hadda Maxaa tiri (standard) ayaa la barayaa; Maay waa roadmap-ka." },
];

function coachInit() {
  const chips = $("#coach-chips");
  chips.innerHTML = COACH.map((c, i) => `<button class="chip-btn" type="button" data-i="${i}">${c.q}</button>`).join("");
  chips.querySelectorAll("button").forEach((b) => (b.onclick = () => say(COACH[+b.dataset.i].a)));
  $("#coach-form").onsubmit = (e) => {
    e.preventDefault();
    const t = $("#coach-input").value.trim().toLowerCase();
    $("#coach-input").value = "";
    if (!t) return;
    const hit = COACH.find((c) => c.k.some((k) => t.includes(k)));
    say(hit ? hit.a : "Ma fahmin — dooro mid ka mid ah su'aalaha sare, ama weydii: “sidee ilmaha u bilaabaa?”");
  };
}

function say(text) {
  const box = $("#coach-box");
  box.textContent = text;
  box.classList.remove("pop");
  void box.offsetWidth;
  box.classList.add("pop");
}

/* ---------- login / diiwaangelin ---------- */

function renderJoin() {
  const p = get("baro.parent");
  $("#join-title").textContent = p?.pass ? "Login waalidka" : "Samee account-ka waalidka";
  if (!p?.pass) return renderJoinForm();
  if (!unlocked()) return renderLogin(p);
  return renderJoined(p);
}

function renderJoinForm() {
  $("#join-box").innerHTML = `
    <form id="join-form" novalidate>
      <div class="two">
        <label>Username <input name="user" autocomplete="username" placeholder="fadumo_1" required></label>
        <label>Lahjad
          <select name="dialect"><option>Maxaa tiri</option><option>Maay</option></select>
        </label>
      </div>
      <label>Password <input name="pass" type="password" autocomplete="new-password" placeholder="ugu yaraan 6 xaraf" required></label>
      <label>Magaca waalidka <input name="parent" autocomplete="name" required></label>
      <label>WhatsApp <input name="whatsapp" inputmode="tel" placeholder="+252 61 …"></label>
      <div class="kids-form">
        <p class="sect">Ilmaha (ilaa 3)</p>
        <div id="kids"></div>
        <button class="ghost wide" id="add-kid" type="button">➕ Ku dar ilmo</button>
      </div>
      <label class="check"><input type="checkbox" name="consent"> Waxaan xaqiijinayaa inaan ahay waalid/masuul ilmaha.</label>
      <p class="err muted" id="join-err"></p>
      <button class="btn primary" type="submit">Samee account</button>
    </form>
    <div class="demo">
      <p class="muted">Ma rabtaa inaad isla markiiba tijaabiso? <strong>demo / demo1234</strong></p>
      <button class="ghost wide" id="demo-btn" type="button">🔑 Isticmaal account-ka demo</button>
    </div>`;
  const addKid = () => {
    const rows = $("#kids").querySelectorAll(".kid-row").length;
    if (rows >= MAX_KIDS) return;
    const row = document.createElement("div");
    row.className = "kid-row";
    row.innerHTML = `<label>Magaca ilmaha <input name="child" autocomplete="off" ${rows ? "" : "required"}></label>
      <label>Da'da <input name="age" type="number" min="3" max="14" value="6" aria-label="Da'da"></label>`;
    $("#kids").append(row);
    $("#add-kid").disabled = $("#kids").querySelectorAll(".kid-row").length >= MAX_KIDS;
  };
  addKid();
  $("#add-kid").onclick = addKid;
  $("#join-form").onsubmit = (e) => { e.preventDefault(); submitJoin(e.target); };
  $("#demo-btn").onclick = async () => {
    set("baro.parent", {
      user: "demo",
      pass: await makePass("demo1234"),
      parent: "Demo",
      whatsapp: "",
      children: [{ id: "k1", name: "Ayaan", age: 6 }],
      dialect: "Maxaa tiri",
      date: today(),
    });
    unlock();
    renderJoin();
  };
}

async function submitJoin(f) {
  const d = Object.fromEntries(new FormData(f));
  const err = $("#join-err");
  const user = d.user.trim().toLowerCase();
  if (!/^[a-z0-9_]{3,16}$/.test(user)) return (err.textContent = "Username: 3–16 xaraf (a-z, 0-9, _).");
  if ((d.pass || "").length < 6) return (err.textContent = "Password-ku waa ugu yaraan 6 xaraf.");
  if (!d.parent.trim()) return (err.textContent = "Magaca waalidka waa loo baahan yahay.");
  if (!d.consent) return (err.textContent = "Waa inaad xaqiijisaa inaad tahay waalid/masuul.");
  const children = [...f.querySelectorAll(".kid-row")]
    .map((r) => ({
      name: r.querySelector('[name="child"]').value.trim(),
      age: Number(r.querySelector('[name="age"]').value),
    }))
    .filter((c) => c.name);
  if (!children.length) return (err.textContent = "Ugu yaraan hal ilmo ayaa loo baahan yahay.");
  if (children.some((c) => !(c.age >= 3 && c.age <= 14))) return (err.textContent = "Da'du waa inay u dhexeyso 3–14.");
  set("baro.parent", {
    user,
    pass: await makePass(d.pass),
    parent: d.parent.trim(),
    whatsapp: d.whatsapp.trim(),
    dialect: d.dialect,
    date: today(),
    children: children.slice(0, MAX_KIDS).map((c, i) => ({ id: "k" + (i + 1), ...c })),
  });
  unlock();
  renderJoin();
}

function renderLogin(p) {
  $("#join-box").innerHTML = `
    <div class="lock">
      <p class="okbig">🔒 Geli xogtaada</p>
      <p class="muted">${kids(p).length > 1 ? "Ilmaha" : "Ilmaha"} <strong>${esc(kids(p).map((k) => k.name).join(", "))}</strong> — geli username iyo password.</p>
      <form id="login-form" class="login-form">
        <input name="user" value="${esc(p.user)}" autocomplete="username" autocapitalize="none" spellcheck="false" aria-label="Username">
        <input name="pass" type="password" autocomplete="current-password" placeholder="Password" aria-label="Password">
        <p class="err muted" id="login-err"></p>
        <button class="btn primary" type="submit">Geli</button>
      </form>
      <button class="ghost wide" id="forgot" type="button">Ma illowday password-ka?</button>
    </div>`;
  $("#login-form").onsubmit = async (e) => {
    e.preventDefault();
    const f = e.target;
    const okUser = f.user.value.trim().toLowerCase() === p.user;
    if (okUser && (await checkPass(f.pass.value, p.pass))) {
      unlock();
      renderJoin();
    } else {
      $("#login-err").textContent = "Username ama password waa khalad.";
    }
  };
  $("#forgot").onclick = () => {
    if (confirm("Xogta qalabka (diiwaangelinta) waa la tirtirayaa. Ma rabtaa?")) {
      localStorage.removeItem("baro.parent");
      lock();
      renderJoin();
    }
  };
}

function renderJoined(p) {
  const ks = kids(p);
  const txt = `Diiwaangelinta Baro Soomaali\nUser: ${p.user}\nWaalid: ${p.parent}\nIlmaha: ${ks.map((k) => `${k.name} (${k.age} jir)`).join(", ")}\nLahjad: ${p.dialect}\nWhatsApp: ${p.whatsapp || "-"}`;
  $("#join-box").innerHTML = `
    <div class="joined">
      <p class="okbig">✅ Waad ku guulaysatay!</p>
      <p>Ilmaha <strong>${esc(ks.map((k) => `${k.name} (${k.age})`).join(", "))}</strong> waa la diiwaangeliyay. Username: <strong>${esc(p.user)}</strong></p>
      <div class="cta">
        <a class="btn primary" href="app.html">Fur app-ka</a>
        <a class="btn" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(txt)}">📤 WhatsApp ku dir</a>
      </div>
      <div class="cta">
        <button class="ghost" id="join-edit" type="button">Beddel xogta</button>
        <button class="ghost" id="join-lock" type="button">🔒 Ka bax</button>
      </div>
    </div>`;
  $("#join-lock").onclick = () => { lock(); renderJoin(); };
  $("#join-edit").onclick = () => {
    if (confirm("Xogta qalabka waa la tirtirayaa — account cusub ayaa la samaynayaa. Ma rabtaa?")) {
      localStorage.removeItem("baro.parent");
      lock();
      renderJoin();
    }
  };
}

/* ---------- cod & maqal ---------- */

function renderAudio(services) {
  $("#audio-box").innerHTML = services.map((s) => `
    <a class="link" href="${s.url}" target="_blank" rel="noopener">
      <span class="temoji">${s.emoji}</span>
      <span class="ttitle">${esc(s.title)} <span class="tag">${esc(s.tag)}</span></span>
      <span class="muted">${esc(s.desc)}</span>
    </a>`).join("");
}

/* ---------- links ---------- */

function renderLinks(links) {
  $("#links-box").innerHTML = links.map((l) => `
    <a class="link" href="${l.url}" target="_blank" rel="noopener">
      <span class="temoji">${l.emoji}</span>
      <span class="ttitle">${esc(l.title)}</span>
      <span class="muted">${esc(l.desc)}</span>
    </a>`).join("");
}

/* ---------- boot ---------- */

(async () => {
  try {
    const [d, l, a] = await Promise.all([
      fetch("data/topics.json", { cache: "no-store" }).then((r) => r.json()),
      fetch("data/links.json", { cache: "no-store" }).then((r) => r.json()),
      fetch("data/audio.json", { cache: "no-store" }).then((r) => r.json()),
    ]);
    words = d.topics.flatMap((t) => t.words);
    renderLinks(l.links);
    renderAudio(a.services);
    startQuiz();
    renderJoin();
    coachInit();
  } catch {
    $("#quiz-box").innerHTML = `<p class="muted">Xogta lama soo qaadi karin — server-ka shid oo dib u celi.</p>`;
  }
})();

if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).catch(() => {});
