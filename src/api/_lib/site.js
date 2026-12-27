// Shared by the build script and the two server functions.
'use strict';
const fs = require('fs');
const path = require('path');

const SITE = 'https://gibraltarreclaimed.com/';
const CARD_V = 'v1';                       // bump to refresh every cached town preview image
const RATE = 0.0026932853413011073;        // ln(6.8 / 4.85622770688) / 125, the 1901 to 2026 average
const yearFor = a => Math.ceil(2026 + Math.log(a / 6.8) / RATE);

const here = (...p) => path.join(__dirname, ...p);
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const norm = q => q.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const slugify = q => norm(q).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const num = (a, lang) => a.toLocaleString(lang === 'es' ? 'es-ES' : 'en-GB');

// ---- municipalities: [name, province, km², INE code, NUTS3 region, population] ----
let MUNI = null, BY_SLUG = null, BY_CODE = null;
function dataDir() {
  for (const d of [here('..', 'data'), here('..', '..', 'data'), path.join(process.cwd(), 'data')]) if (fs.existsSync(path.join(d, 'muni.json'))) return d;
  throw new Error('data/ not found');
}
function towns() {
  if (MUNI) return { MUNI, BY_SLUG, BY_CODE };
  MUNI = JSON.parse(fs.readFileSync(path.join(dataDir(), 'muni.json'), 'utf8'));
  const n = {}; for (const r of MUNI) { const b = slugify(r[0]); n[b] = (n[b] || 0) + 1; }
  BY_SLUG = new Map(); BY_CODE = new Map();
  for (const r of MUNI) { const b = slugify(r[0]); const s = n[b] > 1 ? b + '-' + slugify(r[1]) : b; r.slug = s; BY_SLUG.set(s, r); BY_CODE.set(r[3], r); }
  return { MUNI, BY_SLUG, BY_CODE };
}
let GEO = {};
function geoFor(r) {
  if (!GEO[r[4]]) GEO[r[4]] = JSON.parse(fs.readFileSync(path.join(dataDir(), 'geo', r[4] + '.json'), 'utf8'));
  return GEO[r[4]][r[3]] || null;
}

// ---- words for every page type ----
const Q = { en: 'What if Gibraltar never stopped growing?', es: '¿Y si Gibraltar no dejara de crecer?' };
const HOME = {
  en: { title: 'Gibraltar Reclaimed: what if it never stopped growing?', social: Q.en, desc: 'Gibraltar’s reported land area is 40% larger than in 1901. See how it made more room for itself, and what might happen if its growth never stopped.' },
  es: { title: 'Gibraltar Reclaimed: ¿y si no dejara de crecer?', social: Q.es, desc: 'La superficie publicada de Gibraltar es un 40 % mayor que en 1901. Descubre cómo le ganó espacio al mar y qué podría pasar si nunca dejara de crecer.' },
};
function townMeta(r, lang) {
  const name = r[0], a = num(r[2], lang), yes = r[2] <= 6.8, y = yes ? 2026 : yearFor(r[2]);
  const es = lang === 'es';
  const title = es ? `¿Es Gibraltar más grande que ${name}?` : `Is Gibraltar bigger than ${name}?`;
  const desc = es
    ? (yes ? `Gibraltar ya es más grande que ${name}. Superficies publicadas: ${name}, ${a} km² (IGN, 2025); Gibraltar, 6,8 km².` : `Gibraltar todavía no es más grande que ${name} (${a} km²). En teoría, a su ritmo histórico, lo sería en ${y}.`)
    : (yes ? `Gibraltar is already bigger than ${name}. Published areas: ${name} ${a} km² (IGN, 2025), Gibraltar 6.8 km².` : `Gibraltar isn’t bigger than ${name} (${a} km²). Yet. On a hypothetical projection, it would be by ${y}.`);
  const body = es
    ? (yes ? `Dato real: Gibraltar mide 6,8 km² y ${name} (${r[1]}) ${a} km², según el Instituto Geográfico Nacional.` : `Proyección hipotética: ${name} (${r[1]}) mide ${a} km² según el Instituto Geográfico Nacional. Si Gibraltar siguiera creciendo un 0,27 % al año, su media desde 1901, alcanzaría esa superficie en ${y}.`)
    : (yes ? `Real data: Gibraltar is 6.8 km² and ${name} (${r[1]}) is ${a} km², according to Spain’s national mapping agency (IGN).` : `Hypothetical projection: ${name} (${r[1]}) is ${a} km² according to Spain’s national mapping agency (IGN). If Gibraltar kept growing at 0.27% a year, its average since 1901, it would reach that area in ${y}.`);
  const p = es ? 'es/tu-pueblo/' + r.slug : 'your-town/' + r.slug;
  return { title, desc, body, url: SITE + p, alt: { en: SITE + 'your-town/' + r.slug, es: SITE + 'es/tu-pueblo/' + r.slug },
    image: `${SITE}og/town/${CARD_V}/${lang}/${r[3]}.jpg`, imageAlt: es ? `Contorno de Gibraltar junto al de ${name}, a la misma escala` : `Outline of Gibraltar next to ${name}, at the same scale`, robots: 'noindex, follow', town: true };
}

// ---- the <head> block every page variant shares ----
function headBlock(m, lang) {
  const alt = m.alt ? Object.entries(m.alt).map(([l, u]) => `<link rel="alternate" hreflang="${l}" href="${esc(u)}">`).join('') + (m.xdefault ? `<link rel="alternate" hreflang="x-default" href="${esc(m.xdefault)}">` : '') : '';
  return `<!--META--><title>${esc(m.title)}</title>
<meta name="description" content="${esc(m.desc)}">
<meta name="robots" content="${m.robots || 'index, follow, max-image-preview:large'}">
<link rel="canonical" href="${esc(m.url)}">${alt}
<meta property="og:site_name" content="Gibraltar Reclaimed"><meta property="og:type" content="website"><meta property="og:locale" content="${lang === 'es' ? 'es_ES' : 'en_GB'}"><meta property="og:locale:alternate" content="${lang === 'es' ? 'en_GB' : 'es_ES'}">
<meta property="og:url" content="${esc(m.url)}"><meta property="og:title" content="${esc(m.social || m.title)}"><meta property="og:description" content="${esc(m.desc)}">
<meta property="og:image" content="${esc(m.image)}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:alt" content="${esc(m.imageAlt || m.title)}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(m.social || m.title)}"><meta name="twitter:description" content="${esc(m.desc)}"><meta name="twitter:image" content="${esc(m.image)}"><meta name="twitter:image:alt" content="${esc(m.imageAlt || m.title)}"><!--/META-->`;
}
const withHead = (html, block) => html.replace(/<!--META-->[\s\S]*?<!--\/META-->/, block);
// the town result as plain text at the top of the text version (no-JavaScript visitors, screen readers, link checkers)
const withLead = (html, text, lang) => html.replace(new RegExp(`(<h2 id="text-h-${lang}">[^<]*</h2>)`), `$1\n<p><strong>${esc(text)}</strong></p>`);

// share links in the page itself point at this page in this language before the script runs (the script then keeps them current)
const withShare = (html, m) => {
  const text = m.share || m.desc, u = encodeURIComponent(m.url);
  const wa = esc('https://wa.me/?text=' + encodeURIComponent(text + ' ' + m.url));
  return html.replace(/<a id="wa" href="[^"]*"/, `<a id="wa" href="${wa}"`)
    .replace(/<a hidden id="fb" class="ic" href="[^"]*"/, `<a hidden id="fb" class="ic" href="${esc('https://www.facebook.com/sharer/sharer.php?u=' + u)}"`)
    .replace(/<a hidden id="xx" class="ic" href="[^"]*"/, `<a hidden id="xx" class="ic" href="${esc('https://x.com/intent/post?text=' + encodeURIComponent(text) + '&url=' + u)}"`)
    .replace('<a id="cmpwa" href="#"', m.town ? `<a id="cmpwa" href="${wa}"` : '<a id="cmpwa" href="#"');
};

module.exports = { SITE, CARD_V, RATE, yearFor, esc, slugify, num, towns, geoFor, Q, HOME, townMeta, headBlock, withHead, withLead, withShare };
