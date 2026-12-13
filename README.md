# 🐪 Baro Soomaali

App yar oo **PWA** ah oo carruurta iyo dadka Soomaalida ee **qurbaha** jooga ku bartaan afka Soomaaliga — erayo, cod Soomaali dhab ah, quiz iyo ciyaar. Build ma leh, backend ma leh, kharash ma leh.

[![License: MIT](https://img.shields.io/badge/License-MIT-0f766e.svg)](LICENSE)
[![PWA](https://img.shields.io/badge/PWA-offline%20ready-0f766e.svg)](#)
[![Vanilla JS](https://img.shields.io/badge/Vanilla-JS%20%2B%20CSS-f7df1e.svg)](#)
[![Live](https://img.shields.io/badge/Live-baro--soomaali.vercel.app-000000.svg?logo=vercel)](https://baro-soomaali.vercel.app)

<img src="demo.gif" alt="Baro Soomaali — 3 il-biriqsi demo: cashar, quiz, fursado iyo install" width="320">

> **3 il-biriqsi**: cashar → quiz → fursadaha la furay → sida loo rakibo.

---

## Maxaa ku jira

- **6 topic / 60 eray** (Qoyska, Cunto, Salaan, Jidhka, Midabada, Xayawaanka) — sawir, eray, tarjumaad iyo cod.
- **Quiz** laba nooc: *maqal → dooro sawir* iyo *sawir → dooro eray*.
- **XP + streak** maalin kasta (localStorage — account ma jiro).
- **Offline**: service worker ayaa shell-ka iyo codka soo hore u kaydiya.
- **Install**: telifoonka/host-ka "Add to Home Screen".
- **Fursado**: quiz kasta oo la dhammeeyo waxa uu furaa link fursad (WhatsApp community, koorsooyin, Loom…), mid mid.
- **Natiijada la wadaag**: badhan WhatsApp ayaa natiijada u diri karta kooxda/qaataha.
- **Bogga hore (landing)**: hero + demo GIF, quiz 5 su'aalood, kaaliye iyo diiwaangelinta waalidka.
- **Diiwaangelinta waalidka**: waalid/masuul keliya ayaa qora **ilaa 3 ilmo**; horumar kastaa si gaar ah ayaa loo kaydiyaa.
- **Kaaliyaha**: jawaabo degdeg ah — sidee loo bilaabo, rakib, offline, waqti, lahjad.
- **Login waalidka**: username + password (PBKDF2) ayaa furta aagga waalidka — app-ka carruurtu si toos ah ayuu u shaqeeyaa.
- **Cod & Maqal**: 7 adeeg oo Soomaali ah — idaacado toos ah, sheekooyin carruur iyo buugaag cod leh.
- **🃏 AI Flashcards**: kaarar 3D ah (rogid, cod) + nidaam spaced-repetition kuu celiya erayada aad illowday.

## Bogga hore (landing)

`index.html` waa bogga xayeysiiska; app-ka laftiisu waa `app.html`.

- **Hero** + `demo.gif` + CTA ("Bilow quiz-ga", "Fur app-ka").
- **Quiz 5 su'aalood**: sawir → eray iyo eray → sawir; jawaab kasta waa la sharraxaa.
- **Kaaliyaha**: sanduuq su'aalo-badh oo ku salaysan ereyo muhiim ah (`COACH` ee `landing.js`). **Ma aha LLM** — waa rule-based; halkaas ayaa AI dhab ah lagu xiri karaa (fetch → API).
- **Diiwaangelinta waalidka**: kaliya waalid/masuul ayaa diiwaangelin kara ilmaha.
- **Fursadaha**: links-ka WhatsApp/Loom/koorsooyin, oo dhammaantood clickable.

## Diiwaangelinta waalidka

`index.html#join` → magaca waalidka, WhatsApp, magaca ilmaha, da' (3–14), lahjad iyo xaqiijinta waalidnimo.

- Xogta waxay ku kaydsan tahay `localStorage` (`baro.parent`, `children[]`) — **server ma jiro**, account ma jiro.
- **Ilaa 3 ilmo** account kasta: foomka waxaad ku dari kartaa row-yo dheeraad ah, aagga waalidka (`app.html#/parent`) waxaad ku dari/kala dooran kartaa.
- Horumar kasta wuxuu leeyahay key gaar: `baro.p.<childId>` (`xp`, `streak`, `learned`, `best`).
- "📤 WhatsApp ku dir" waxay soo saartaa `wa.me` fariin (diiwaangelinta oo dhan) — halkaas ayaad ka arki kartaa.
- `app.html` wuxuu ku salaamayaa magaca ilmaha markii la diiwaangeliyo.

> Diiwaangelin dhab ah (accounts, macallin/waalid kasta, natiijooyin server-ka) waxay u baahan tahay backend — tusaale Neon Postgres + Functions.

### Login waalidka (username + password)

- Diiwaangelinta waxay weyddiisaa **username** (3–16: `a-z 0-9 _`) iyo **password** (≥ 6 xaraf); password-ka waxaa lagu kaydiyaa **PBKDF2-SHA256 (100k, salt random)** — `auth.js`.
- Login waxaa loo baahan yahay marka la galo `index.html#join` ama `app.html#/parent`.
- Furitaanku wuxuu socdaa `sessionStorage` gudaha tab-ka; "🔒 Ka bax" ayaa damiya.
- **Account demo**: `demo` / `demo1234` (badhanka "Isticmaal account-ka demo").
- **Password illoobay**: "Ma illowday password-ka?" wuxuu tirtiraa xogta qalabka oo dib ayaa loo sameeyaa — **ma jiro reset server-side** (server ma jiro).
- **Ma aha auth server-side**: qof qalabka hela wuu tirtiri karaa xogta.

## 🃏 AI Flashcards (`app.html#/cards`)

Kaarar casri ah: hore = emoji + eray Soomaali + cod; dhabarka = tarjumaad + topic. Saddex qiimeyn: **Mar kale / Waa fiican / Fudud**.

Nidaamku waa **spaced repetition** (SM-2-lite), ma aha LLM:

- `reps`, `ease` (2.5→1.3–3.0), `interval` (maalmood), `due` (maalin).
- **Mar kale** → `due = maanta` (dib ayaa lagu arki doonaa); **Waa fiican** → `1` maalin ka dib; **Fudud** → `interval × ease × 1.3` (ugu yaraan 3).
- Deck-ka: erayada **due** hore, ka dib kuwa cusub — **12 kaarar** session kasta.
- Kaydka: `baro.srs.<childId>`; qiimeyn `Waa fiican`/`Fudud` waxay erayga u calaamadisaa "la bartay" (`learned`), +1 ⭐ kaar kasta.

Haddii aad rabto AI dhab ah (jumlado lagu dhisay, jawaab-bixin), meesha lagu xiri karo waa `cardsPage()` — `fetch` → API.

## 🎧 Cod & Maqal — adeegyo Soomaali

Liiska `data/audio.json` (bogga hore: `#audio`):

| Adeeg | Nooc | Link |
|---|---|---|
| BBC Soomaali | Toos | [bbc.com/somali](https://www.bbc.com/somali/bbc_somali_radio/liveradio) |
| VOA Soomaali | Toos | [voasomali.com/live](https://www.voasomali.com/live/audio/65) |
| Geeljire | Sheekooyin / gabayo | [geeljire.org/series](https://geeljire.org/series) |
| Sheeko | Carruur | [sheeko.app](https://www.sheeko.app/) |
| Sheekooyin af-Soomaali | Carruur (Spotify) | [open.spotify.com](https://open.spotify.com/show/712AF2qD6t6WsOxWYwk4jX) |
| Storybooks Canada | Akhris + cod | [storybookscanada.ca/stories/so](https://www.storybookscanada.ca/stories/so) |
| Radio Risaala | Toos | [radiorisaala.com/livestream](https://radiorisaala.com/livestream) |

Ku dar adeeg cusub: kaliya `data/audio.json` (emoji, tag, title, desc, url).


## Sida loo shido

```bash
git clone https://github.com/Faratoon/baro-soomaali.git
cd baro-soomaali
./start.sh
# → http://localhost:8080
```

Ama:

```bash
python3 -m http.server 8080
```

> ⚠️ `index.html`/`app.html` ha ku furin `file://` — `fetch()` wuu xirmayaa, boggu madhan ayuu noqonayaa.

## Rakib (Install) — telifoonka

App-ku waa PWA: **ma u baahna App Store/Play Store**, oo wuu shaqeeyaa offline ka dib markii la rakibay.

| Qalab | Tallaabooyin |
|---|---|
| **Android** (Chrome) | Menu **⋮** → **Add to Home screen** → *Install* |
| **iPhone** (Safari) | Badhanka **Share** → **Add to Home Screen** → *Add* |
| **Desktop** (Chrome/Edge) | Cinwaanka (address bar) → icon-ka **Install** / ⊕ |

Shuruud: HTTPS (ama `localhost`) — GitHub Pages wuu bixiyaa.


## Qaab-dhismeedka

```
baro-soomaali/
├── index.html            # landing (hero, quiz, diiwaangelin)
├── app.html              # app shell (casharro, quiz, progress)
├── landing.js            # quiz 5 su'aalood, kaaliyaha, form-ka waalidka
├── auth.js               # username + password (PBKDF2) + sessionStorage
├── profile.js            # kids() + MAX_KIDS = 3
├── styles.css            # mobile-first UI + dark mode + landing
├── app.js                # router, cashar, quiz, XP, links, waalidka
├── sw.js                 # offline cache
├── manifest.webmanifest  # install (start_url: app.html)
├── data/
│   ├── topics.json       # 6 topic × 10 eray
│   ├── links.json        # fursadaha (unlock order)
│   └── audio.json        # 7 adeeg cod Soomaali ah
├── audio/<topic>/<eray>.wav
├── demo.gif              # 3s demo (README)
└── icon-192.png, icon-512.png
```

## Xogta — `data/topics.json`

```json
{
  "id": "qoyska",
  "title": "Qoyska",
  "emoji": "👨‍👩‍👧‍👦",
  "words": [
    { "id": "hooyo", "so": "hooyo", "en": "mother", "emoji": "👩" }
  ]
}
```

- `id` = slug (magaca faylka codka).
- `emoji` waa **sawirka** quiz-ga → topic gudaheedii mid walba waa inuu **gaar** yahay, haddii kale su'aashu laba jawaab bay yeelanaysaa.

## Codka (30 fayl)

Faylasha hadda waa **placeholder aamusnaan ah**. Duub cod Soomaali dhab ah oo ku beddel:

```
audio/qoyska/  hooyo aabo aboowe walaal ayeeyo awoowe ilmo wiil gabar qoys
audio/cunto/   canjeero bariis hilib digaag kalluun biyo caano shaah malab muus
audio/salaan/  is-ka-warran waa-hagaag subax-wanaagsan galab-wanaagsan
               habeen-wanaagsan mahadsanid fadlan haa maya nabadgelyo
```

- Qol deggan, telefoon 10 cm, **hal eray hal fayl**.
- Haddii `.mp3` isticmaasho: `app.js` → `AUDIO_EXT = "mp3"`.
- iOS: cod ma soo baxo ilaa user-ku taabto — badhanka "Dhageyso" ayaa u gaar ah.

## Quiz & fursadaha

Quiz kasta oo la dhammeeyo: `+10 XP`, streak-ka wuu cusboonaysiiyaa, erayada oo dhan "la bartay" ayaa loo calaamadeeyaa.
`data/links.json` → `unlock` = inta quiz ee loo baahan yahay in la dhammeeyo:

| Fursad | Unlock |
|---|---|
| AI-Whatsapp Community | 0 (mar walba) |
| Website Questionnaire | 1 quiz |
| Fasalka Barashada AI | 1 quiz |
| WhatsApp Room: AI BOT (4 maalmood) | 2 quiz |
| AI Video Editing | 2 quiz |
| Nala Shaqee — Loom | 3 quiz |

Natiijada quiz-ga waxay ku kaydsan tahay **qaabka (device)** — `localStorage`. Qaataha ayaa "📤 Natiijada WhatsApp ku dir" riixa si natiijada loo arko.

## Fursadaha & Xiriirka

- 💬 [AI-Whatsapp Community](https://chat.whatsapp.com/DIu9h23H5R28ozxfMFTkdq)
- 📝 [Website Questionnaire](https://somalibotmaster.net)
- 🤖 [Fasalka Barashada AI](https://chat.whatsapp.com/CEDDPttA5a4K6ZkQsDp4ah)
- ⚙️ [WhatsApp Room: AI BOT (Automation) — 4 maalmood](https://chat.whatsapp.com/KzkcjwraeYhCsUXaexgNyM)
- 🎬 [AI Video Editing](https://chat.whatsapp.com/DIu9h23H5R28ozxfMFTkdq)
- 🤝 [Nala Shaqee — Loom](https://loom.com/invite/f510cb6235b947838f247150307bfbeb)

## Live

**https://baro-soomaali.vercel.app**

- **Vercel** (static, build ma jiro): `main` push → production deploy.
- Local: `./start.sh` → `http://localhost:8080`
- HTTPS waa loo baahan yahay service worker-ka (Vercel wuu bixiyaa).
- `vercel.json`: `sw.js` iyo `data/*` oo `no-cache` ah.

<details><summary>GitHub Pages (ikhtiyaar)</summary>

Repo → **Settings → Pages** → branch `main` → `/ (root)` → `https://faratoon.github.io/baro-soomaali/`.

</details>

Service worker: haddii aad beddesho fayl, `sw.js` `CACHE` version kor u qaad (`baro-v10` → `baro-v11`).

## Roadmap

- [ ] Cod dhab ah (60/60) — hadda placeholder
- [ ] Topic cusub: Tirooyin, Wakhtiga
- [ ] Sync server-ka (account multi-device, waalid/ilmo)
- [ ] Maay dialect
- [ ] Ciwaanka "leaderboard" ee fasalada

## Wax ka beddel (Contributing)

1. Fork
2. `git checkout -b feature/mid-cusub`
3. Commit + push
4. Pull Request

Erayo cusub? Kaliya `data/topics.json` + faylasha codka. Emoji-ha topic gudaheedii ha isku dhaqmin.

## License

[MIT](LICENSE) — isticmaal, beddel, faafi.
