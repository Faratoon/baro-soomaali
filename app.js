import { checkPass, unlocked, unlock, lock } from "./auth.js";
import { kids, MAX_KIDS } from "./profile.js";
import { initPWA, syncInstall } from "./pwa.js";

const view = document.getElementById("view");
const AUDIO_EXT = "wav"; // markaad codka dhabta ah duubto: "mp3"
const LEGACY = "baro"; // xogta hore (hal ilmo)

const todayStr = () => new Date().toLocaleDateString("sv-SE");
const parent = () => { try { return JSON.parse(localStorage.getItem("baro.parent")); } catch { return null; } };
const currentKid = () => {
  const ks = kids(parent());
  const id = localStorage.getItem("baro.active");
  return ks.find((k) => k.id === id) || ks[0] || null;
};
let CURRENT = currentKid();
const pkey = () => `baro.p.${CURRENT?.id ?? "guest"}`;
// ilmo kastaa horumar gaar ah; xogta hore waxay u guurtaa ilmaha koowaad
const load = () => {
  let s = {};
  const first = kids(parent())[0];
  try {
    s = JSON.parse(localStorage.getItem(pkey()) || (first && CURRENT?.id === first.id ? localStorage.getItem(LEGACY) : null)) || {};
  } catch {}
  return { xp: 0, streak: 0, last: null, learned: {}, best: {}, ...s };
};
const save = (s) => localStorage.setItem(pkey(), JSON.stringify(s));
const shuffle = (a) => a.map((v) => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);

let topics = null;
async function data() {
  if (!topics) topics = await (await fetch("data/topics.json", { cache: "no-store" })).json();
  return topics;
}
const T = (id) => topics.topics.find((t) => t.id === id);
const audioSrc = (t, w) => `audio/${t.id}/${w.id}.${AUDIO_EXT}`;

let linksCache = null;
async function linksData() {
  if (!linksCache) linksCache = await (await fetch("data/links.json", { cache: "no-store" })).json();
  return linksCache;
}
const doneCount = (d, s) => d.topics.filter((t) => s.best[t.id] !== undefined).length;

// locked links waa div (ma aha <a>) si aan keyboard-ku u taaban link aan furan
function linkCard(l, done) {
  const locked = done < l.unlock;
  const inner = `<span class="temoji">${locked ? "🔒" : l.emoji}</span>
    <span class="ttitle">${l.title}</span>
    <span class="muted">${locked ? `Furan ${l.unlock} quiz ka dib` : l.desc}</span>`;
  return locked
    ? `<div class="link locked">${inner}</div>`
    : `<a class="link" href="${l.url}" target="_blank" rel="noopener">${inner}</a>`;
}

let player;
const play = (src) => { player?.pause(); player = new Audio(src); player.play().catch(() => {}); };

function markLearned(topicId, wordId) {
  const s = load();
  const l = (s.learned[topicId] ||= []);
  if (!l.includes(wordId)) l.push(wordId);
  save(s);
}

function touchStreak(s) {
  const t = todayStr();
  if (s.last === t) return;
  const y = new Date(Date.now() - 864e5).toLocaleDateString("sv-SE");
  s.streak = s.last === y ? s.streak + 1 : 1;
  s.last = t;
}

/* ---------- views ---------- */

async function home() {
  const d = await data();
  const s = load();
  const ks = kids(parent());
  view.innerHTML = `
    <section class="hero">
      <div>
        <h1>Baro Soomaali</h1>
        <p class="muted">${CURRENT ? `Ku soo dhawow, <strong>${CURRENT.name}</strong> 👋` : "10 daqiiqo maalintii. Eray, cod, ciyaar."}</p>
      </div>
      <div class="chips">
        <span class="chip">🔥 ${s.streak}</span>
        <span class="chip">⭐ ${s.xp}</span>
      </div>
    </section>
    ${ks.length > 1 ? `<div class="chips kids-switch">${ks.map((k) => `<button class="chip ${k.id === CURRENT.id ? "on" : ""}" data-kid="${k.id}">${k.name}</button>`).join("")}</div>` : ""}
    <div class="topics">
      ${d.topics.map((t) => {
        const n = (s.learned[t.id] || []).length;
        return `<button class="topic" data-topic="${t.id}">
          <span class="temoji">${t.emoji}</span>
          <span class="ttitle">${t.title}</span>
          <span class="muted">${n}/${t.words.length} eray</span>
          <span class="bar"><i style="width:${(n / t.words.length) * 100}%"></i></span>
        </button>`;
      }).join("")}
    </div>
    <button class="ghost wide" data-install hidden>📲 Rakib app-ka</button>
    <button class="ghost wide" id="prog">📊 Horumarka</button>
    <a class="ghost wide linkbtn" href="index.html#audio">🎧 Cod & Maqal</a>
    <button class="ghost wide" id="parent">👨‍👩‍👧 Waalidka</button>
    <button class="ghost wide" id="cards">🃏 AI Flashcards</button>
    <button class="ghost wide" id="links">🎁 Fursadaha & Xiriirka</button>`;
  view.querySelectorAll("[data-topic]").forEach((b) => (b.onclick = () => (location.hash = `#/lesson/${b.dataset.topic}`)));
  document.getElementById("prog").onclick = () => (location.hash = "#/progress");
  document.getElementById("parent").onclick = () => (location.hash = "#/parent");
  document.getElementById("cards").onclick = () => (location.hash = "#/cards");
  document.getElementById("links").onclick = () => (location.hash = "#/links");
  syncInstall();
  view.querySelectorAll("[data-kid]").forEach((b) => (b.onclick = () => {
    localStorage.setItem("baro.active", b.dataset.kid);
    CURRENT = currentKid();
    home();
  }));
}

let step = 0;
async function lesson(topicId, i = 0) {
  await data();
  const t = T(topicId);
  if (!t) return (location.hash = "#/");
  step = i;
  const w = t.words[step];
  view.innerHTML = `
    <div class="row">
      <button class="ghost" id="back">←</button>
      <span class="muted">${t.emoji} ${t.title} · ${step + 1}/${t.words.length}</span>
    </div>
    <div class="card">
      <div class="emoji">${w.emoji}</div>
      <div class="word">${w.so}</div>
      <div class="en muted">${w.en}</div>
      <button class="btn" id="listen">🔊 Dhageyso</button>
    </div>
    <button class="btn primary" id="next">${step === t.words.length - 1 ? "Quiz-ga bilow →" : "Xiga →"}</button>`;
  document.getElementById("listen").onclick = () => { play(audioSrc(t, w)); markLearned(t.id, w.id); };
  document.getElementById("back").onclick = () => (location.hash = "#/");
  document.getElementById("next").onclick = () => {
    markLearned(t.id, w.id);
    if (step === t.words.length - 1) location.hash = `#/quiz/${t.id}`;
    else lesson(topicId, step + 1);
  };
}

let quizState = null;

async function startQuiz(topicId) {
  await data();
  const t = T(topicId);
  if (!t) return (location.hash = "#/");
  const qs = shuffle(t.words.slice()).slice(0, 6).map((w, i) => ({ w, type: i % 2 ? "word" : "audio" }));
  quizState = { t, qs, i: 0, score: 0, locked: false, finished: false };
  paintQ();
}

function paintQ() {
  const { t, qs, i } = quizState;
  if (i >= qs.length) return finishQuiz();
  const item = qs[i];
  const choices = shuffle([item.w, ...shuffle(t.words.filter((w) => w.id !== item.w.id)).slice(0, 3)]);
  const prompt = item.type === "audio"
    ? `<div class="emoji">🎧</div><button class="btn" id="replay">🔊 Dhageyso</button><p class="muted">Maxay tahay?</p>`
    : `<div class="emoji">${item.w.emoji}</div><p class="muted">Erayga Soomaaliga ah?</p>`;
  const opts = choices.map((c) => `<button class="opt" data-id="${c.id}">${item.type === "audio" ? c.emoji : c.so}</button>`).join("");

  view.innerHTML = `
    <div class="row">
      <button class="ghost" id="back">←</button>
      <span class="muted">${t.emoji} Quiz · ${i + 1}/${qs.length}</span>
      <span class="muted">${quizState.score} ✓</span>
    </div>
    <div class="card">${prompt}</div>
    <div class="opts">${opts}</div>`;

  document.getElementById("back").onclick = () => (location.hash = "#/");
  if (item.type === "audio") document.getElementById("replay").onclick = () => play(audioSrc(t, item.w));
  view.querySelectorAll(".opt").forEach((b) => (b.onclick = () => answer(b, item)));
}

function answer(btn, item) {
  if (quizState.locked) return;
  quizState.locked = true;
  const ok = btn.dataset.id === item.w.id;
  if (ok) { quizState.score++; btn.classList.add("ok"); }
  else {
    btn.classList.add("bad");
    view.querySelectorAll(".opt").forEach((b) => { if (b.dataset.id === item.w.id) b.classList.add("ok"); });
  }
  setTimeout(() => {
    if (!location.hash.startsWith("#/quiz")) return;
    quizState.locked = false;
    quizState.i++;
    paintQ();
  }, ok ? 650 : 1200);
}

async function finishQuiz() {
  const { t, score, qs } = quizState;
  if (!quizState.finished) {
    quizState.finished = true;
    const s = load();
    s.xp += 10;
    touchStreak(s);
    s.learned[t.id] = t.words.map((w) => w.id);
    s.best[t.id] = Math.max(s.best[t.id] || 0, score);
    save(s);
  }
  const [L, d] = [await linksData(), await data()];
  const s = load();
  const done = doneCount(d, s);
  const unlocked = L.links.filter((l) => l.unlock <= done);
  const nextLocked = L.links.find((l) => l.unlock > done);

  view.innerHTML = `
    <div class="card">
      <div class="emoji">🎉</div>
      <div class="word">${score}/${qs.length}</div>
      <p class="muted">Casharkaad dhammaysatay! +10 ⭐</p>
    </div>
    <button class="btn" id="share">📤 Natiijada WhatsApp ku dir</button>
    <h2 class="sect">Fursadaha la furay</h2>
    ${unlocked.map((l) => linkCard(l, done)).join("")}
    ${nextLocked ? `<p class="muted center">🔒 ${nextLocked.title} — fur markaad dhamaysato ${nextLocked.unlock} quiz</p>` : ""}
    <button class="btn primary" id="again">Quiz mar kale</button>
    <button class="ghost wide" id="home">Casharro kale</button>`;

  document.getElementById("share").onclick = () => {
    const txt = `Baro Soomaali 🐪\n${t.title}: ${score}/${qs.length}\nXP: ${s.xp} · Casharro: ${done}/${d.topics.length}\n${location.origin}`;
    window.open("https://wa.me/?text=" + encodeURIComponent(txt), "_blank", "noopener");
  };
  document.getElementById("again").onclick = () => startQuiz(t.id);
  document.getElementById("home").onclick = () => (location.hash = "#/");
}

async function linksPage() {
  const [L, d] = [await linksData(), await data()];
  const s = load();
  const done = doneCount(d, s);
  view.innerHTML = `
    <div class="row">
      <button class="ghost" id="back">←</button>
      <span class="muted">Fursadaha</span>
    </div>
    <div class="card">
      <div class="word">${done}/${d.topics.length}</div>
      <p class="muted">quiz la dhammeeyay — fursad kastaa waxay furtaa mid ka dib</p>
    </div>
    ${L.links.map((l) => linkCard(l, done)).join("")}
    <p class="muted center">Natiijadaada waxaad "📤 Natiijada WhatsApp ku dir" kaga diri kartaa quiz-ga dhammaadkiisa.</p>`;
  document.getElementById("back").onclick = () => (location.hash = "#/");
}

async function progress() {
  const d = await data();
  const s = load();
  const total = d.topics.reduce((n, t) => n + t.words.length, 0);
  const done = d.topics.reduce((n, t) => n + (s.learned[t.id] || []).length, 0);
  view.innerHTML = `
    <div class="row">
      <button class="ghost" id="back">←</button>
      <span class="muted">Horumarka</span>
    </div>
    <div class="card">
      <div class="word">${done}/${total}</div>
      <p class="muted">eray la bartay</p>
      <div class="chips">
        <span class="chip">🔥 ${s.streak} maalmood</span>
        <span class="chip">⭐ ${s.xp} XP</span>
      </div>
    </div>
    ${d.topics.map((t) => {
      const n = (s.learned[t.id] || []).length;
      return `<div class="topic static">
        <span class="temoji">${t.emoji}</span>
        <span class="ttitle">${t.title}</span>
        <span class="muted">${n}/${t.words.length} · quiz ${s.best[t.id] ?? "–"}/6</span>
        <span class="bar"><i style="width:${(n / t.words.length) * 100}%"></i></span>
      </div>`;
    }).join("")}
    <button class="ghost wide" id="reset">Nadiifi xogta</button>`;
  document.getElementById("back").onclick = () => (location.hash = "#/");
  document.getElementById("reset").onclick = () => {
    if (confirm("Ma tirtirtaa horumarka oo dhan?")) { localStorage.removeItem(KEY); progress(); }
  };
}

/* ---------- waalidka (login) ---------- */

function renderLoginGate(p) {
  view.innerHTML = `
    <div class="row"><button class="ghost" id="back">←</button><span class="muted">Waalidka</span></div>
    <div class="card">
      <div class="emoji">🔒</div>
      <p class="muted">Ilmaha <strong>${p.child}</strong> — geli username iyo password.</p>
      <form id="login-form" class="login-form">
        <input name="user" value="${p.user}" autocomplete="username" autocapitalize="none" spellcheck="false" aria-label="Username">
        <input name="pass" type="password" autocomplete="current-password" placeholder="Password" aria-label="Password">
        <p class="err muted" id="login-err"></p>
        <button class="btn primary" type="submit">Geli</button>
      </form>
    </div>`;
  document.getElementById("back").onclick = () => (location.hash = "#/");
  document.getElementById("login-form").onsubmit = async (e) => {
    e.preventDefault();
    const f = e.target;
    if (f.user.value.trim().toLowerCase() === p.user && (await checkPass(f.pass.value, p.pass))) {
      unlock();
      parentPage();
    } else {
      document.getElementById("login-err").textContent = "Username ama password waa khalad.";
    }
  };
}

async function parentPage() {
  const p = parent();
  if (!kids(p).length) {
    view.innerHTML = `
      <div class="row"><button class="ghost" id="back">←</button><span class="muted">Waalidka</span></div>
      <div class="card">
        <div class="emoji">👨‍👩‍👧</div>
        <p class="muted">Weli ma jiro diiwaangelin.</p>
        <a class="btn primary linkbtn" href="index.html#join">Diiwaangeli ilmaha</a>
      </div>`;
    document.getElementById("back").onclick = () => (location.hash = "#/");
    return;
  }
  if (p.pass && !unlocked()) return renderLoginGate(p);

  const ks = kids(p);
  const d = await data();
  const s = load();
  const total = d.topics.reduce((n, t) => n + t.words.length, 0);
  const done = d.topics.reduce((n, t) => n + (s.learned[t.id] || []).length, 0);
  view.innerHTML = `
    <div class="row"><button class="ghost" id="back">←</button><span class="muted">Waalidka</span></div>
    <div class="card">
      <div class="emoji">👨‍👩‍👧</div>
      <div class="word">${p.parent}</div>
      <p class="muted">@${p.user} · ${p.dialect}</p>
    </div>
    <h2 class="sect">Ilmaha (${ks.length}/${MAX_KIDS})</h2>
    <div class="kids">
      ${ks.map((k) => `<div class="kid ${k.id === CURRENT?.id ? "on" : ""}">
        <span class="kidname">${k.name}<span class="muted"> · ${k.age} jir</span></span>
        ${k.id === CURRENT?.id ? `<span class="chip">⭐</span>` : `<button class="ghost sm" data-switch="${k.id}" type="button">Dooro</button>`}
        ${ks.length > 1 ? `<button class="ghost sm" data-del="${k.id}" type="button" aria-label="Tirtir ${k.name}">✕</button>` : ""}
      </div>`).join("")}
    </div>
    ${ks.length < MAX_KIDS ? `<form id="kid-add" class="kid-add">
      <input name="name" placeholder="Magaca ilmaha" required aria-label="Magaca ilmaha">
      <input name="age" type="number" min="3" max="14" value="6" aria-label="Da'da">
      <button class="btn primary" type="submit">Ku dar</button>
    </form>` : `<p class="muted center">3 ilmo ayaa xadka sare ah.</p>`}
    <div class="card">
      <div class="word">${done}/${total}</div>
      <p class="muted">${CURRENT?.name} — eray la bartay</p>
      <div class="chips"><span class="chip">🔥 ${s.streak}</span><span class="chip">⭐ ${s.xp}</span></div>
    </div>
    ${d.topics.map((t) => {
      const n = (s.learned[t.id] || []).length;
      return `<div class="topic static">
        <span class="temoji">${t.emoji}</span>
        <span class="ttitle">${t.title}</span>
        <span class="muted">${n}/${t.words.length} · quiz ${s.best[t.id] ?? "–"}/6</span>
        <span class="bar"><i style="width:${(n / t.words.length) * 100}%"></i></span>
      </div>`;
    }).join("")}
    <a class="ghost wide linkbtn" href="index.html#join">⚙️ Beddel xogta</a>
    <button class="ghost wide" id="plock">🔒 Ka bax</button>`;

  document.getElementById("back").onclick = () => (location.hash = "#/");
  document.getElementById("plock").onclick = () => { lock(); parentPage(); };

  view.querySelectorAll("[data-switch]").forEach((b) => (b.onclick = () => {
    localStorage.setItem("baro.active", b.dataset.switch);
    CURRENT = currentKid();
    parentPage();
  }));
  view.querySelectorAll("[data-del]").forEach((b) => (b.onclick = () => {
    if (!confirm("Ma tirtirtaa ilmahan?")) return;
    const prof = parent();
    prof.children = kids(prof).filter((k) => k.id !== b.dataset.del);
    delete prof.child;
    delete prof.age;
    localStorage.setItem("baro.parent", JSON.stringify(prof));
    if (localStorage.getItem("baro.active") === b.dataset.del) localStorage.removeItem("baro.active");
    CURRENT = currentKid();
    parentPage();
  }));
  const add = document.getElementById("kid-add");
  if (add) add.onsubmit = (e) => {
    e.preventDefault();
    const name = add.name.value.trim();
    const age = Number(add.age.value);
    if (!name || !(age >= 3 && age <= 14)) return;
    const prof = parent();
    const list = kids(prof);
    if (list.length >= MAX_KIDS) return;
    prof.children = [...list, { id: "k" + Math.random().toString(36).slice(2, 7), name, age }];
    delete prof.child;
    delete prof.age;
    localStorage.setItem("baro.parent", JSON.stringify(prof));
    parentPage();
  };
}

/* ---------- kaarar (adaptive spaced repetition) ---------- */

const SRS_KEY = () => `baro.srs.${CURRENT?.id ?? "guest"}`;
const srsLoad = () => { try { return JSON.parse(localStorage.getItem(SRS_KEY())) || {}; } catch { return {}; } };
const srsSave = (m) => localStorage.setItem(SRS_KEY(), JSON.stringify(m));
const day = () => Math.floor(Date.now() / 864e5);
const DECK_MAX = 12;

let fc = null;

async function cardsPage() {
  const d = await data();
  const srs = srsLoad();
  const all = d.topics.flatMap((t) => t.words.map((w) => ({ ...w, topic: t.id, topicTitle: t.title })));
  const due = all.filter((w) => srs[w.id] && srs[w.id].due <= day());
  const fresh = all.filter((w) => !srs[w.id]);
  const deck = [...shuffle(due), ...shuffle(fresh)].slice(0, DECK_MAX);

  if (!deck.length) {
    const next = Math.min(...all.map((w) => srs[w.id]?.due ?? Infinity));
    const days = Number.isFinite(next) ? next - day() : 0;
    view.innerHTML = `
      <div class="row"><button class="ghost" id="back">←</button><span class="muted">Kaarar</span></div>
      <div class="card">
        <div class="emoji">✅</div>
        <p class="muted">Maanta kaarar kuma hadhin${days > 0 ? ` — soo noqo ${days} maalmood` : ""}.</p>
      </div>
      <button class="ghost wide" id="home">Casharro</button>`;
    document.getElementById("back").onclick = () => (location.hash = "#/");
    document.getElementById("home").onclick = () => (location.hash = "#/");
    return;
  }
  fc = { deck, i: 0, graded: 0 };
  paintCard();
}

function paintCard() {
  const { deck, i } = fc;
  if (i >= deck.length) return finishCards();
  const w = deck[i];
  view.innerHTML = `
    <div class="row">
      <button class="ghost" id="back">←</button>
      <span class="muted">🃏 ${i + 1}/${deck.length}</span>
      <span class="muted">⭐ ${load().xp}</span>
    </div>
    <div class="fc-bar"><i style="width:${(i / deck.length) * 100}%"></i></div>
    <div class="fc" id="fc" role="button" tabindex="0" aria-label="Rog kaarka">
      <div class="fc-inner" id="fc-inner">
        <div class="fc-face fc-front">
          <button class="fc-audio" id="fc-audio" type="button" aria-label="Dhageyso">🔊</button>
          <span class="fc-emoji">${w.emoji}</span>
          <span class="fc-word">${w.so}</span>
          <span class="fc-hint">Taabo si aad u rogto</span>
        </div>
        <div class="fc-face fc-back">
          <span class="fc-en">${w.en}</span>
          <span class="fc-topic">${w.topicTitle}</span>
        </div>
      </div>
    </div>
    <div class="fc-actions" id="fc-actions" hidden>
      <button class="fc-rate again" data-g="0" type="button">Mar kale</button>
      <button class="fc-rate good" data-g="1" type="button">Waa fiican</button>
      <button class="fc-rate easy" data-g="2" type="button">Fudud</button>
    </div>
    <p class="muted center" id="fc-note">Kaarar gaaban — 12 kaliya.</p>`;

  const flip = () => {
    document.getElementById("fc-inner").classList.add("flipped");
    document.getElementById("fc-actions").hidden = false;
    document.getElementById("fc-note").textContent = "Sidee baad u xasuusatay?";
  };
  const card = document.getElementById("fc");
  card.onclick = flip;
  card.onkeydown = (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); flip(); } };
  document.getElementById("fc-audio").onclick = (e) => {
    e.stopPropagation();
    play(audioSrc({ id: w.topic }, w));
  };
  view.querySelectorAll(".fc-rate").forEach((b) => (b.onclick = (e) => { e.stopPropagation(); rate(+b.dataset.g); }));
  document.getElementById("back").onclick = () => (location.hash = "#/");
}

function rate(grade) {
  const w = fc.deck[fc.i];
  const srs = srsLoad();
  const r = srs[w.id] || { ease: 2.5, interval: 0, reps: 0 };
  if (grade === 0) {
    r.interval = 0;
    r.ease = Math.max(1.3, +(r.ease - 0.2).toFixed(2));
  } else if (grade === 1) {
    r.interval = r.reps ? Math.max(1, Math.round(r.interval * r.ease)) : 1;
  } else {
    r.interval = Math.max(3, Math.round((r.interval || 1) * r.ease * 1.3));
    r.ease = Math.min(3, +(r.ease + 0.05).toFixed(2));
  }
  r.reps = (r.reps || 0) + 1;
  r.due = day() + r.interval;
  srs[w.id] = r;
  srsSave(srs);
  if (grade > 0) markLearned(w.topic, w.id);
  const s = load();
  s.xp += 1;
  save(s);
  fc.graded++;
  fc.i++;
  paintCard();
}

function finishCards() {
  view.innerHTML = `
    <div class="card">
      <div class="emoji">🎴</div>
      <div class="word">${fc.graded}/${fc.deck.length}</div>
      <p class="muted">kaarar la dhammeeyay · +${fc.graded} ⭐</p>
    </div>
    <button class="btn primary" id="more">Deck cusub</button>
    <button class="ghost wide" id="home">Casharro</button>`;
  document.getElementById("more").onclick = cardsPage;
  document.getElementById("home").onclick = () => (location.hash = "#/");
}

/* ---------- router ---------- */

const TITLES = { lesson: "Cashar", quiz: "Quiz", cards: "Kaarar", progress: "Horumarka", links: "Fursadaha", parent: "Waalidka" };

function route() {
  const seg = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean);
  const h1 = document.getElementById("page-title");
  if (h1) h1.textContent = TITLES[seg[0]] || "Baro Soomaali";
  if (seg[0] === "lesson" && seg[1]) return lesson(seg[1]);
  if (seg[0] === "quiz" && seg[1]) return startQuiz(seg[1]);
  if (seg[0] === "progress") return progress();
  if (seg[0] === "links") return linksPage();
  if (seg[0] === "cards") return cardsPage();
  if (seg[0] === "parent") return parentPage();
  return home();
}

window.addEventListener("hashchange", route);
route();

initPWA();
