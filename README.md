# Gibraltar Reclaimed: developer handover

GibraltarReclaimed.com, English and Spanish. A scrollytelling piece about Gibraltar's land reclamation (real data to 2026, then a hypothetical projection), with a comparison tool for every Spanish municipality and share cards.

The homepage design is approved. Homepage wording was corrected on 24 December 2026 (see the corrections log in `content/en.md`, page F). This package is everything needed to deploy, test and maintain it.

Start with `DEPLOYMENT_CHECKLIST.md`.

## What's in the package

```
dist/                  Ready to deploy. Built from source/ by scripts/build.js. Deploy this folder as is.
source/                The approved site: app.js, index.html, img/, data/, share/og/ (milestone preview images)
src/                   Server functions, shared server code and hosting config, copied into dist/ by the build
  api/page.js          Town pages: /your-town/<slug>, /es/tu-pueblo/<slug>
  api/og.js            Town preview images: /og/town/<v>/<en|es>/<INE code>.jpg
  api/_lib/            site.js (shared), card.gen.js (generated), milestones.json, fonts/
  static/              favicon, touch icon, 404 page
  vercel.json          Routes, function settings, cache and security headers
content/               The 15 content pages: en.md, es.md, sources.json, site.json, dataset, images
scripts/               pages.js (content pages), build.js, extract-card.js
tools/                 textver.js (static text version), og.py (milestone preview images), ign-outlines.py (swap outlines to IGN)
qa/                    Automated checks and their latest reports
test/                  server.js (local stand-in for the host), e2e.py (browser checks)
README.md              This file
DEPLOYMENT_CHECKLIST.md
SEO.md                 URLs, canonical, hreflang, what is and isn't indexed, and why
ANALYTICS.md           Events, parameters, provider setup
FACTS.md               Every published number with its source, EN and ES, for press materials
LICENSES.md            Rights and attribution for every image, map, dataset and font, with what still needs fixing
MAINTENANCE.md         How the site is kept up to date
PRIVACY.md             Privacy review pack (GA4 via GTM, consent, optional Plausible)
analytics/             gtm-container-import.json: GA4 tags, trigger and variables for GTM-WJW98F7D
config.json            Search Console token and GTM container ID used by the build
QA.md                  What was tested, results, and what still needs real devices
config.example.json    Blank config for other environments
```

## How it works

The site is static apart from two small Node functions.

| URL | Served by | Indexed |
|---|---|---|
| `/` | `dist/index.html`, English | Yes |
| `/es/` | `dist/es/index.html`, Spanish | Yes |
| `/the-numbers`, `/reaches-la-linea`, `/m/l2126`, `/es/llega-a-la-linea` … (22 per language) | static page per shared milestone: the full site with that moment's title, description and preview image; opens on that moment | No (`noindex, follow`) |
| `/your-town/<slug>`, `/es/tu-pueblo/<slug>` (8,132 each) | `api/page.js`: the full site with that town's head tags; opens on the comparison | No (`noindex, follow`) |
| `/og/town/v1/<en\|es>/<code>.jpg` | `api/og.js`: the 1200 × 630 preview card for that town, drawn on request and cached by the CDN | n/a |
| `/og/<milestone>.jpg`, `/og/<milestone>-es.jpg` | static images | n/a |

No URL redirects. Every shared link opens the experience itself, at the address that was shared.

**Town previews.** `api/og.js` draws each town's card with the same code the site uses for its downloadable cards. `scripts/extract-card.js` copies the renderer out of `app.js` at build time, so the server card and the browser card cannot drift apart. Each image is drawn once per CDN region, then served from cache. All 16,264 (8,132 towns × 2 languages) were rendered in testing: no failures, 14 ms each on average, largest 121 KB.

**Loading.** The opening screen is readable before any imagery arrives. Imagery arrives in this order:

1. 600 px previews of the three opening map layers (about 55 KB in total)
2. full-resolution opening map
3. previews of the far layers
4. everything else

Images are served as WebP with JPEG fallback. Data-saver and 2G connections skip full resolution for the far layers. The town list (150 KB compressed) waits until the opening map is sharp. A 12 KB area list arrives early, so the counts on the story screens don't wait for it.

**Languages.** `/` is English and `/es/` is Spanish. The language buttons switch in place and update the address between `/` and `/es/`. Milestone and town pages have one URL per language.

## Build

Requires Node 20 or later.

```
npm ci
npm run build            # source/ -> dist/
npm run serve            # local stand-in host on http://localhost:8790
npm run qa:data          # data audit, writes qa/consistency-report.md
npm run qa:previews      # link previews as crawlers see them, writes qa/previews-report.md (needs Python 3 + Pillow)
npm run qa:render-all    # renders every town preview, both languages (about 5 minutes)
```

Always build with the config: `node scripts/build.js source config.json`. It adds the Search Console meta tag, Consent Mode defaults and the Tag Manager container.

## Changing content after launch

The design and copy are frozen. If something must change:

- **Story copy or numbers**: edit `STOPS` and `T` in `source/app.js`. Then run:
  1. `npm run textver` (rebuilds the static text version in `index.html`)
  2. `python3 tools/og.py` (redraws the milestone preview images)
  3. `npm run build`
  4. `npm run qa:data`
- **Town card layout or wording**: edit `townCard` or `T` in `source/app.js`, rebuild, then bump `CARD_V` in `src/api/_lib/site.js` (v1 → v2). Social platforms cache images by URL, so a new version is the only way to make them fetch new ones.
- **Municipality data**: replace `source/data/muni.json` and `areas.json` (sorted by area, same order), then run `npm run qa:data`. The data audit checks the 388 / 8,132 / 35 counts in the copy against the data.

## Hosting

Built for Vercel: `dist/vercel.json` holds the routes, the function settings and the headers. Another host works if it can:

- serve `dist/` statically with clean URLs
- rewrite the five patterns in `vercel.json` to the two Node functions

Each function is a plain `(req, res)` handler. `test/server.js` is a working example of the routing.

Caching:

- `app.js` is versioned by content hash and cached for a year.
- Images and data are cached for 30 days in browsers and a year at the CDN.
- Town pages and town images are cached at the CDN until the next deploy.

A deploy clears the CDN. Platform caches (WhatsApp, Facebook, LinkedIn) don't clear on deploy: see `CARD_V` under *Changing content after launch*.

## Known limits

- **Scroll length in the page:** `<div id="spacer" style="height:3215vh">` in `index.html` holds the story's scroll length before the script runs, so nothing jumps on load. It is (number of screens + 1) × 100vh. If screens are added or removed, update it (the script sets the exact value either way).
- **2D map on devices without a graphics chip:** where WebGL would run in software (SwiftShader, llvmpipe), the site uses the 2D map. Add `?render=gl` to force the 3D map, `?render=2d` to force 2D.

- **Untested on real devices.** iPhone Safari, Android Chrome and the Instagram, Facebook and WhatsApp in-app browsers have not been tested on real phones. The checklist is in `QA.md`.
- **Social previews not yet verified live.** They can only be checked once the domain is live.
- **Licensing** (`LICENSES.md`): clear for non-commercial use, apart from one decision on two toned IWM photos and one check on an AWM photo.

## Editing the content pages

1. Edit `content/en.md` and `content/es.md` together. The facts must match. `[text](@A)` links to a page, `[text](~key)` links to a source in `content/sources.json`.
2. If a title or short line changes, run `python3 tools/og-pages.py`.
3. Run `npm run build`, then `node qa/pages.js dist` and `npm run qa:data`.
4. Add factual changes to the corrections log on the About page.
