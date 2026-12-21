// /og/town/<version>/<en|es>/<INE code>.jpg
// Draws the 1200 x 630 link-preview card for one municipality on demand, with the same code the site uses
// for its downloadable cards (card.gen.js is extracted from app.js at build time). The CDN caches each image,
// so every town is drawn once per version, not once per share.
'use strict';
const path = require('path');
const { createCanvas, GlobalFonts } = require('@napi-rs/canvas');
const S = require('./_lib/site.js');
const C = require('./_lib/card.gen.js');

let fontsReady = false;
function fonts() {
  if (fontsReady) return;
  // IBM Plex Sans Condensed, official unmodified files from @ibm/plex-sans-condensed 3.0.0, SIL Open Font License 1.1 (fonts/OFL.txt)
  for (const w of ['Medium', 'SemiBold', 'Bold']) GlobalFonts.registerFromPath(path.join(__dirname, '_lib', 'fonts', `IBMPlexSansCondensed-${w}.woff2`), 'IBM Plex Sans Condensed');
  fontsReady = true;
}

// Async encoding matters: in tests the synchronous encoder kept native memory it never released
// (about 0.1 MB per image), the async one stayed flat over 3,000 renders. A fresh canvas per request
// keeps concurrent requests on one warm instance from drawing over each other.
async function render(r, lang) {
  fonts(); C.setLang(lang);
  const yes = r[2] <= 6.8, y = yes ? 2026 : C.yearFor(r[2]);
  const m = { id: 'town-' + r[3], town: r, ty: y, y, slug: 'your-town/' + r.slug, slugEs: 'es/tu-pueblo/' + r.slug, geo: S.geoFor(r) };
  const c = createCanvas(1200, 630), x = c.getContext('2d');
  C.townCard(m, 'o', c, x, 1200, 630);
  return c.encode('jpeg', 86);
}

module.exports = async (req, res) => {
  const u = new URL(req.url, 'http://x');
  const lang = u.searchParams.get('lang') === 'es' ? 'es' : 'en';
  const r = S.towns().BY_CODE.get(String(u.searchParams.get('code') || ''));
  if (!r) { res.statusCode = 404; res.setHeader('Cache-Control', 'public, max-age=60'); return res.end('not found'); }
  try {
    const buf = await render(r, lang);
    res.statusCode = 200;
    res.setHeader('Content-Type', 'image/jpeg');
    res.setHeader('Content-Length', buf.length);
    res.setHeader('Cache-Control', 'public, max-age=604800, s-maxage=31536000, immutable');
    res.end(buf);
  } catch (e) {
    res.statusCode = 500; res.setHeader('Cache-Control', 'no-store'); res.end('render failed');
  }
};
module.exports.render = render;
