# SEO and URLs

## Decision

Only the two home pages are indexed: `/` (English) and `/es/` (Spanish). Everything else is shareable but not indexed.

The campaign earns links and coverage for one piece. Splitting that across 16,000+ template pages would dilute it. Those pages would also be thin and near-identical, which is exactly what search engines discount.

| Page | Count | robots | canonical | hreflang | In sitemap |
|---|---|---|---|---|---|
| `/`, `/es/` | 2 | `index, follow, max-image-preview:large` | self | en, es, x-default (→ `/`) | Yes |
| Milestone pages, e.g. `/reaches-la-linea`, `/es/llega-a-la-linea` | 44 | `noindex, follow` | self | en, es pair | No |
| Town pages, `/your-town/<slug>`, `/es/tu-pueblo/<slug>` | 16,264 | `noindex, follow` | self | en, es pair | No |
| Unknown town | n/a | `noindex, follow`, HTTP 404 | n/a | n/a | No |

`noindex, follow` means search engines can still follow the links out of these pages to the home pages, so links pointing at a town or milestone page still help the home pages.

`noindex` is never combined with a canonical pointing somewhere else (Google treats that as a contradiction). Each page is canonical to itself.

## Why not redirects

The old share pages used an instant `<meta refresh>` to `/#town-28079`. Search engines would have seen 16,000 pages redirecting to the home page. That's now gone. Town and milestone URLs serve the full experience at their own address. The app opens on the right town or moment, and the address stays as shared.

## Permanent URLs

- English: `https://gibraltarreclaimed.com/`
- Spanish: `https://gibraltarreclaimed.com/es/`
- Milestones: 22 English slugs and 22 Spanish ones, listed in `src/api/_lib/milestones.json`
- Towns: `your-town/<slug>` and `es/tu-pueblo/<slug>`. The slug is the name lowercased, with accents removed and runs of other characters turned into hyphens (`la-linea-de-la-concepcion`). Where two municipalities share a name, the province is added (`torrent-girona`, `rebollar-caceres`; 34 such pages).

These are permanent. Changing a slug breaks every link already shared.

The old hash links (`/#town-28079`, `/#es-s-linea`, `/#sim-2500`) still work.

## Content pages

15 pages in each language, built by `scripts/pages.js` from `content/en.md` and `content/es.md`. They are static, indexable, self-canonical and paired by hreflang. Each has its own title, description, share image, breadcrumb and structured data (Article, AboutPage or WebPage, plus Dataset on the method page). Slugs are in `content/site.json`. Treat them as permanent.

Every page links to related pages in its text, in the "Read next" cards and in the footer. `node qa/pages.js dist` checks all of this and prints how many pages link to each one.

## Files

- `robots.txt`: allows everything except `/api/`, and points to the sitemap. Preview images are served under `/og/`, not `/api/`, so crawlers that obey robots.txt (X does) can still fetch them.
- `sitemap.xml`: the two home pages and the 30 content pages, with their hreflang alternates.
- The static HTML of both home pages contains the whole story as text, in that page's language, with sources. Without JavaScript it reads as a complete article.

## If you later want town pages indexed

Index a deliberate subset, not all of them: for example the 65 municipalities over 100,000 people, plus the provincial capitals.

To do that:

1. In `src/api/_lib/site.js`, `townMeta`: set `robots` to `index, follow` for those codes.
2. Add those URLs to the sitemap in `scripts/build.js`.
3. Give those pages something unique beyond the template sentence. Without it they will still be thin.

## After launch

1. Add both home pages to Google Search Console and Bing Webmaster Tools, and submit `sitemap.xml`.
2. Check that the URL Inspection tool shows `/` and `/es/` as indexable, and the hreflang pair is detected.
3. Spot-check one town page in URL Inspection. It should report "Excluded by noindex tag". That's intended.
