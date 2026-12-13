const $ = (s, r = document) => r.querySelector(s);
const get = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const set = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const shuffle = (a) => a.map((v) => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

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
  $("#quiz-box").innerHTML = `
    <div class="card flat center">
      <div class="word">${s}/${n}</div>
      <p class="muted">${msg}</p>
    </div>
    <div class="cta">
      <a class="btn primary" href="app.html">Fur app-ka oo sii wad</a>
      <button class="btn" id="q-again" type="button">Dib u celi</button>
    </div>`;
  $("#q-again").onclick = startQuiz;
  set("baro.quiz", { score: s, n, date: new Date().toLocaleDateString("sv-SE") });
}

/* ---------- kaaliyaha ---------- */

const COACH = [
  { q: "Sidee ilmaha u bilaabaa?", k: ["bilaab", "bilow", "sidee", "ilmo", "caruur"], a: "1) Diiwaangeli ilmaha qaybta hoose. 2) Quiz-ga 5 su'aal ku tijaabi. 3) Maalin kasta 10 daqiiqo cashar, streak-ana la soco." },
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

/* ---------- diiwaangelinta ---------- */

function renderJoin() {
  const p = get("baro.parent");
  if (p?.child) return renderJoined(p);
  $("#join-box").innerHTML = `
    <form id="join-form" novalidate>
      <label>Magaca waalidka <input name="parent" required autocomplete="name"></label>
      <label>WhatsApp <input name="whatsapp" inputmode="tel" placeholder="+252 61 …"></label>
      <label>Magaca ilmaha <input name="child" required autocomplete="off"></label>
      <div class="two">
        <label>Da'da <input name="age" type="number" min="3" max="14" value="6"></label>
        <label>Lahjad
          <select name="dialect"><option>Maxaa tiri</option><option>Maay</option></select>
        </label>
      </div>
      <label class="check"><input type="checkbox" name="consent"> Waxaan xaqiijinayaa inaan ahay waalid/masuul ilmaha.</label>
      <p class="err muted" id="join-err"></p>
      <button class="btn primary" type="submit">Diiwaangeli</button>
    </form>`;
  $("#join-form").onsubmit = (e) => { e.preventDefault(); submitJoin(e.target); };
}

function submitJoin(f) {
  const d = Object.fromEntries(new FormData(f));
  const err = $("#join-err");
  const age = Number(d.age);
  if (!d.parent.trim() || !d.child.trim()) return (err.textContent = "Magaca waalidka iyo ilmaha waa loo baahan yahay.");
  if (!d.consent) return (err.textContent = "Waa inaad xaqiijisaa inaad tahay waalid/masuul.");
  if (!(age >= 3 && age <= 14)) return (err.textContent = "Da'du waa inay u dhexeyso 3–14.");
  const p = {
    parent: d.parent.trim(),
    whatsapp: d.whatsapp.trim(),
    child: d.child.trim(),
    age,
    dialect: d.dialect,
    date: new Date().toLocaleDateString("sv-SE"),
  };
  set("baro.parent", p);
  renderJoined(p);
}

function renderJoined(p) {
  const txt = `Diiwaangelinta Baro Soomaali\nWaalid: ${p.parent}\nIlmo: ${p.child} (${p.age} jir)\nLahjad: ${p.dialect}\nWhatsApp: ${p.whatsapp || "-"}`;
  $("#join-box").innerHTML = `
    <div class="joined">
      <p class="okbig">✅ Waad ku guulaysatay!</p>
      <p>Ilmaha <strong>${esc(p.child)}</strong> (${p.age} jir) waa la diiwaangeliyay — app-ka wuu salaamayaa.</p>
      <div class="cta">
        <a class="btn primary" href="app.html">Fur app-ka</a>
        <a class="btn" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(txt)}">📤 WhatsApp ku dir</a>
      </div>
      <button class="ghost wide" id="join-edit" type="button">Beddel xogta</button>
    </div>`;
  $("#join-edit").onclick = () => { localStorage.removeItem("baro.parent"); renderJoin(); };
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
    const [d, l] = await Promise.all([
      fetch("data/topics.json").then((r) => r.json()),
      fetch("data/links.json").then((r) => r.json()),
    ]);
    words = d.topics.flatMap((t) => t.words);
    renderLinks(l.links);
    startQuiz();
    renderJoin();
    coachInit();
  } catch {
    $("#quiz-box").innerHTML = `<p class="muted">Xogta lama soo qaadi karin — server-ka shid oo dib u celi.</p>`;
  }
})();
