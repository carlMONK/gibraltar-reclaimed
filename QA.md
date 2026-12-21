# QA

Status on 21 December 2026, against the build in `dist/`. Everything here ran in desktop Chrome, emulating each device and network.

**Still open:**

- **Real devices.** I couldn't test on actual phones. The checklist is below, for your team.
- **Live previews.** Social previews can only be checked once the domain is live. Rerun the preview check then (deployment checklist, step D).

## Automated checks (all passing)

| Check | Result | How to rerun |
|---|---|---|
| Data audit | **166 / 166 pass**. Covers the model, the continent, Spain, Andalucía and UK areas against their cited sources, the Europe range (7296 to 7317), the milestone tables in both text versions, every history figure, the 388 / 8,132 / 35 counts, every projection year, the simulator milestones, the By area vs On the map labels, EN = ES numbers on every screen, milestone share text, all 16,264 town page titles and descriptions, and the static text version. | `npm run qa:data`; report in `qa/consistency-report.md` |
| Link previews (crawler view) | **15 / 15 pass**. Two home pages, 7 milestone pages, 5 town pages and an unknown town, each fetched as WhatsApp, Facebook, X and LinkedIn. All get the same answer, the right status, title, description and canonical, and an absolute https image of 1200 × 630 between 90 and 122 KB. | `python3 qa/previews.py [base URL]`; report in `qa/previews-report.md` |
| Every town preview image | **16,264 rendered, 0 failures**, no missing outlines. 14 ms on average, 39 ms at most, largest file 121 KB. Memory flat at about 240 MB. | `npm run qa:render-all` |
| Browser routes | **7 / 7 pass**, no script errors, no failed requests. `/` → language switch → `/es/`, `/es/`, milestone pages in both languages, and town pages in both languages on phone and desktop. Town pages open straight on the comparison and keep their own address. | `node test/server.js` then `python3 test/e2e.py` |
| Compare Gibraltar flow | pass: keyboard results, Escape closes and returns focus, empty search message, results stay visible with the keyboard up, long names on all four card formats | Run against the prototype with the same code; repeat by hand on devices (checklist items 2 and 8) |
| No WebGL | pass: the 2D map renders, story and compare work | `?render=2d` |

## Loading (production build, compressed as the host serves it)

| Network | Headline readable | Map ready to scroll | Full-res opening map | Town list |
|---|---|---|---|---|
| Slow 3G (400 kbps, 400 ms) | 0.8 s | **3.1 s** (34 s before; that run had no compression, but the images alone took over 13 s) | 4.9 s | 20 s (in the background) |
| Fast 3G (1.6 Mbps, 150 ms) | 0.3 s | **1.0 s** | 1.6 s | 6 s |

The page downloads 122 KB before the map is ready, down from 877 KB. Story counts appear as soon as a 12 KB area list arrives. The town list only matters once someone searches, and a search made earlier fetches it straight away.

The test blocked Google Fonts. On a real connection the text first shows in the system font, then switches (`display=swap`).

## Screens

- **All 25 screens** at 375×667, 390×844, 430×932, 768×1024, 1280×720, 1440×900 and 1920×1080, in EN and ES (336 captures, in the review board).
- **Small phones:** 320×568 and 360×640, EN and ES.
- **Reduced motion.**
- **La Línea screen:** checked at all seven sizes, both languages. The table shrinks to its headline number, sits clear of the outline, and leaves the outline reaching La Línea's centre visible.

## Real-device checklist (your team)

Run each on the preview deployment, then again on the live domain. Mark pass or fail, and note anything off.

| # | Device / app | Check | Result |
|---|---|---|---|
| 1 | iPhone, Safari (iOS 17 or 18) | Scroll the whole story: smooth, no jumps when the address bar hides | |
| 2 | iPhone, Safari | Compare Gibraltar: type a town with the keyboard up, pick it, Share opens the sheet with the card | |
| 3 | iPhone, Safari | Share → WhatsApp and Share → Save image | |
| 4 | iPhone, Settings › Accessibility › Reduce Motion on | Story still reads, no zooms | |
| 5 | Older iPhone (iOS 15 or 16), if available | Loads, map shows (WebGL or the 2D fallback) | |
| 6 | Android, Chrome | Items 1 to 3; system share sheet includes the image | |
| 7 | Mid-range Android on a weak signal | Opening readable within a few seconds, map follows | |
| 8 | Instagram in-app browser (link from a DM or story) | Opens, scrolls, Compare works, "press and hold to save" hint replaces Download | |
| 9 | Facebook in-app browser | Same as 8 | |
| 10 | WhatsApp: paste `/`, `/es/`, `/reaches-la-linea`, `/your-town/madrid`, `/es/tu-pueblo/la-linea-de-la-concepcion` | Each shows its own title and image. Tap opens the right moment or town | |
| 11 | WhatsApp in-app browser (tap a link inside WhatsApp) | Opens and scrolls | |
| 12 | Desktop Safari | Story, Compare and Share | |
| 13 | Facebook Sharing Debugger, X post composer, LinkedIn Post Inspector | Same URLs as 10: correct title, description and image | |
