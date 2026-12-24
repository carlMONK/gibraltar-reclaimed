# Deployment checklist

Work through this in order. **(Owner)** marks steps that need a decision or an account only the owner holds.

## A. Decisions and blockers

- [x] IGN for all municipal areas; La Línea IECA figure stated in the methodology
- [x] Continents on the site, not in the press release; sources added to the methodology
- [x] SEO indexing strategy (`SEO.md`)
- [x] Analytics: GA4 through GTM-WJW98F7D (`ANALYTICS.md`)
- [x] Non-commercial use confirmed: GISCO outlines OK with the © EuroGeographics notice (on site and town cards)
- [x] Consent banner and privacy notice built (`PRIVACY.md`)
- [x] Satellite credit on the map
- [x] Privacy contact: privacy@gibraltarreclaimed.com
- [x] IWM toning point: risk accepted
- [ ] **(Owner)** Check the AWM photo's copyright marking (`LICENSES.md`)
- [ ] Create hello@gibraltarreclaimed.com the same way and send it a test message. It is on the content pages
- [ ] Make sure privacy@gibraltarreclaimed.com actually receives mail (Namecheap email forwarding)

## B. Domain (Namecheap)

- [ ] **Search Console, domain property** (covers apex, www, http and https):
  1. Search Console › Add property › Domain › `gibraltarreclaimed.com`.
  2. In Namecheap: Domain List › Manage › **Advanced DNS** › Add New Record:
     - Type **TXT Record**
     - Host **@**
     - Value `google-site-verification=ywvMxLHQkHlkcXJhYtnGTL7I32B9rlmFDKEpBjNYJhs`
     - TTL Automatic
  3. Back in Search Console press Verify. DNS can take a few minutes up to an hour.
  
  The same token is also in the `<head>` of both home pages as a meta tag, so a URL-prefix property verifies too once the site is live.
- [ ] **Point the domain at Vercel** (after the project exists, step C). In Namecheap Advanced DNS:
  - `A` record, Host `@`, value as shown in Vercel's Domains screen (normally `76.76.21.21`)
  - `CNAME` record, Host `www`, value as shown in Vercel (normally `cname.vercel-dns.com`)
  - Delete Namecheap's default parking records (the `@` URL redirect and the `www` CNAME to parkingpage).
- [ ] In Vercel: add both `gibraltarreclaimed.com` and `www.gibraltarreclaimed.com`, with **`www` redirecting to the apex**. The canonical URLs, sitemap and share links all use `https://gibraltarreclaimed.com/`.

## C. Build and staging

- [ ] `npm ci && node scripts/build.js source config.json` (config has the Search Console token and GTM ID)
- [ ] `npm run qa:data` → 0 failed. `npm run serve`, then `python3 qa/previews.py` and `python3 test/e2e.py` → 0 failed.
- [ ] **(Owner)** Vercel project in the right team:
  - Root directory `dist`, Framework preset Other, no build command
  - Node 20 or 22
  - Or build in Vercel with `npm ci && node scripts/build.js source config.json` and output `dist`
- [ ] Deploy a **preview** (staging). Check the function logs for `/your-town/madrid` and `/og/town/v1/en/28079.jpg` (cold start, no errors).
- [ ] `node qa/pages.js dist` → all 32 pages pass
- [ ] `python3 qa/previews.py https://<preview-url>` → 0 failed (turn off Vercel deployment protection for this, or use a bypass token).

## D. Analytics (GTM and GA4)

- [ ] **(Owner)** Create the GA4 property and web stream. Note the `G-` ID.
- [ ] Tag Manager › Import Container › `analytics/gtm-container-import.json` (Merge, Rename conflicting). Set **GA4 Measurement ID**.
- [ ] Tag Assistant preview on the staging URL: `gr_*` events fire the GA4 event tag. Consent defaults read as denied.
- [ ] Publish the container. Register the custom dimensions in GA4. Mark `comparison_complete` and `share` as key events.

## E. Real devices (on staging)

- [ ] The 13 checks in `QA.md`. Link previews (item 10) need the live domain.

## F. Go live

- [ ] Promote staging to production. HTTPS issued for both hostnames. `http` → `https` and `www` → apex redirects work.
- [ ] `python3 qa/previews.py https://gibraltarreclaimed.com` → 0 failed.
- [ ] Social previews, live, for `/`, `/es/`, `/reaches-la-linea`, `/your-town/madrid`, `/es/tu-pueblo/la-linea-de-la-concepcion`:
  - [ ] Facebook Sharing Debugger (Scrape Again)
  - [ ] LinkedIn Post Inspector
  - [ ] X draft
  - [ ] WhatsApp chat
- [ ] Repeat QA items 8 to 11 (in-app browsers, WhatsApp) on the live domain.
- [ ] Search Console: submit `https://gibraltarreclaimed.com/sitemap.xml`. URL Inspection on `/` and `/es/` (indexable, hreflang pair found). One town page should show "Excluded by noindex tag", as intended.
- [ ] GA4 Realtime shows the live traffic.

## G. Launch day

- [ ] **(Owner)** Press release and social copy checked figure by figure against `FACTS.md`. No continent comparisons in press copy.
- [ ] **(Owner)** Journalists get `/` or `/es/`, not deep links.
- [ ] Watch Vercel function invocations. `api/og` should settle as the CDN caches each town image. If it keeps climbing, check the `Cache-Control` header on `/og/town/...`.

## Rollback

- Vercel › Deployments › previous › Promote to Production. That takes seconds, and the CDN is cleared.
- Platform caches (WhatsApp, Facebook, LinkedIn) don't clear on deploy. If a preview image was wrong:
  1. Bump `CARD_V` in `src/api/_lib/site.js` and redeploy.
  2. Re-scrape in the Facebook and LinkedIn tools.
