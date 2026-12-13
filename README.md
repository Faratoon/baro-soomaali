# 🐪 Baro Soomaali

App yar oo **PWA** ah oo carruurta iyo dadka Soomaalida ee **qurbaha** jooga ku bartaan afka Soomaaliga — erayo, cod Soomaali dhab ah, quiz iyo ciyaar. Build ma leh, backend ma leh, kharash ma leh.

[![License: MIT](https://img.shields.io/badge/License-MIT-0f766e.svg)](LICENSE)
[![PWA](https://img.shields.io/badge/PWA-offline%20ready-0f766e.svg)](#)
[![Vanilla JS](https://img.shields.io/badge/Vanilla-JS%20%2B%20CSS-f7df1e.svg)](#)

<img src="demo.gif" alt="Baro Soomaali — 3 il-biriqsi demo: cashar, quiz, fursado iyo install" width="320">

> **3 il-biriqsi**: cashar → quiz → fursadaha la furay → sida loo rakibo.

---

## Maxaa ku jira

- **Topic-yo** (Qoyska, Cunto, Salaan) — 10 eray mid kasta: sawir, eray, tarjumaad iyo cod.
- **Quiz** laba nooc: *maqal → dooro sawir* iyo *sawir → dooro eray*.
- **XP + streak** maalin kasta (localStorage — account ma jiro).
- **Offline**: service worker ayaa shell-ka iyo codka soo hore u kaydiya.
- **Install**: telifoonka/host-ka "Add to Home Screen".
- **Fursado**: quiz kasta oo la dhammeeyo waxa uu furaa link fursad (WhatsApp community, koorsooyin, Loom…), mid mid.
- **Natiijada la wadaag**: badhan WhatsApp ayaa natiijada u diri karta kooxda/qaataha.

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

> ⚠️ `index.html` ha ku furin `file://` — `fetch()` wuu xirmayaa, boggu madhan ayuu noqonayaa.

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
├── index.html            # shell
├── styles.css            # mobile-first UI + dark mode
├── app.js                # router, cashar, quiz, XP, links
├── sw.js                 # offline cache
├── manifest.webmanifest  # install
├── data/
│   ├── topics.json       # 3 topic × 10 eray
│   └── links.json        # fursadaha (unlock order)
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

## Deploy (GitHub Pages)

1. Repo → **Settings → Pages**
2. Source: **Deploy from a branch** → `main` → `/ (root)`
3. Link: `https://faratoon.github.io/baro-soomaali/`

Service worker wuxuu u baahan yahay HTTPS (GitHub Pages wuu bixiyaa). Haddii aad beddesho fayl, `sw.js` `CACHE` version kor u qaad (`baro-v3` → `baro-v4`).

## Roadmap

- [ ] Cod dhab ah (30/30)
- [ ] Topic-yo cusub: Jidhka, Midabada, Xayawaanka, Tirooyin
- [ ] Isticmaale-ka-dhexe (account) + natiijada server-ka (waalidka/qaataha)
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
