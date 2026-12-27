// Builds the deployable site in dist/ from the approved prototype.
//   node scripts/build.js <prototype dir> [config.json]
// Output: static pages for / and /es/, one page per shared milestone, the app (minified), imagery, data,
// preview images, the two server functions, vercel.json, robots.txt and sitemap.xml.
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');

const PROTO = path.resolve(process.argv[2] || path.join(__dirname, '..', 'source'));
const CFG = process.argv[3] && fs.existsSync(process.argv[3]) ? JSON.parse(fs.readFileSync(process.argv[3], 'utf8')) : {};
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const S = require(path.join(ROOT, 'src/api/_lib/site.js'));

const rm = p => fs.rmSync(p, { recursive: true, force: true });
const cp = (a, b) => fs.cpSync(a, b, { recursive: true });
const write = (p, s) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); };
const hash = b => crypto.createHash('sha256').update(b).digest('hex').slice(0, 10);

rm(DIST); fs.mkdirSync(DIST);

// 1. app: card renderer for the server, then minify
execFileSync('node', [path.join(ROOT, 'scripts/extract-card.js'), path.join(PROTO, 'app.js'), path.join(ROOT, 'src/api/_lib/card.gen.js')], { stdio: 'inherit' });
const { minify } = require('terser');
const appSrc = fs.readFileSync(path.join(PROTO, 'app.js'), 'utf8');

(async () => {
  const min = (await minify(appSrc, { ecma: 2020, compress: { passes: 2 }, mangle: true, format: { comments: false } })).code;
  const V = hash(min);
  write(path.join(DIST, 'app.js'), min);

  // 2. assets
  cp(path.join(PROTO, 'img'), path.join(DIST, 'img'));
  cp(path.join(PROTO, 'fonts'), path.join(DIST, 'fonts'));
  for (const f of ['muni.json', 'areas.json']) cp(path.join(PROTO, 'data', f), path.join(DIST, 'data', f));
  cp(path.join(PROTO, 'data/geo'), path.join(DIST, 'data/geo'));
  cp(path.join(PROTO, 'share/og'), path.join(DIST, 'og'));
  cp(path.join(ROOT, 'src/api'), path.join(DIST, 'api'));
  cp(path.join(ROOT, 'src/static'), DIST);

  // 3. page template: absolute asset URLs, versioned script, one replaceable meta block
  let html = fs.readFileSync(path.join(PROTO, 'index.html'), 'utf8');
  html = html.replace(/<title>[\s\S]*?<\/title>\s*/, '').replace(/<meta (name="description"|property="og:[^"]+"|name="twitter:[^"]+")[^>]*>\s*/g, '').replace(/<link rel="canonical"[^>]*>\s*/g, '');
  html = html.replace(/<meta name="claude:search"[^>]*>\s*/g, '');
  html = html.replace(/(href|src)="app\.js"/g, `$1="/app.js?v=${V}"`).replace(/href="img\//g, 'href="/img/').replace(/href="fonts\//g, 'href="/fonts/').replace(/url\(fonts\//g, 'url(/fonts/');
  let extra = '<meta name="gr-root" content="/"><meta name="gr-dist" content="1">\n<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><meta name="theme-color" content="#061433">\n';
  const an = CFG.analytics || {};
  // Plausible: paste the snippet from Site settings > General > Site installation as "plausibleSnippet".
  // "plausible" (domain only) falls back to the classic script.
  const plausibleOn = !!(an.plausibleSnippet || an.plausible);
  if (an.plausibleSnippet) extra += an.plausibleSnippet.trim() + '\n';
  else if (an.plausible) extra += `<script defer data-domain="${S.esc(an.plausible)}" src="https://plausible.io/js/script.js"></script><script>window.plausible=window.plausible||function(){(window.plausible.q=window.plausible.q||[]).push(arguments)}</script>\n`;
  else if (an.gtm) extra += `<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'${an.consentDefault === 'granted' ? 'granted' : 'denied'}',wait_for_update:500});try{if(localStorage.getItem('gr_consent')==='granted')gtag('consent','update',{analytics_storage:'granted'})}catch(e){}</script>\n<meta name="gr-consent" content="1">\n<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${S.esc(an.gtm)}');</script>\n`;
  else extra += '<!-- analytics: set "plausible" or "gtm" in config.json and rebuild. Events are listed in ANALYTICS.md -->\n';
  if (CFG.privacyContact) extra = `<meta name="gr-contact" content="${S.esc(CFG.privacyContact)}">\n` + extra;
  if (CFG.searchConsole) extra = `<meta name="google-site-verification" content="${S.esc(CFG.searchConsole)}">\n` + extra;
  html = html.replace(/(<meta name="viewport"[^>]*>\n?)/, `$1<!--META--><!--/META-->\n${extra}`);
  if (an.gtm && !an.plausibleSnippet && !an.plausible) html = html.replace(/(<body[^>]*>)/, `$1<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${S.esc(an.gtm)}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>`);
  if (!html.includes('<!--META-->')) throw new Error('meta block not placed');
  // privacy line in the credits only when analytics is actually on
  if (plausibleOn) html = html.replace(/(<li data-t="cr_photos">[\s\S]*?<\/li>)/, '$1\n        <li data-t="cr_privacy"></li>');

  const ALT = { en: S.SITE, es: S.SITE + 'es/' };
  const EN = html;
  const ES = html.replace('<html lang="en">', '<html lang="es">')
    .replace('<div lang="en">', '<div lang="en" hidden>').replace('<div lang="es" hidden>', '<div lang="es">')
    .replace('aria-labelledby="text-h-en"', 'aria-labelledby="text-h-es"');
  // Spanish pages carry Spanish in the HTML itself, not only after the script runs
  const T = new Function(appSrc.slice(appSrc.indexOf('const T = {'), appSrc.indexOf('\n};', appSrc.indexOf('const T = {')) + 3) + ';return T')();
  const inEs = h => h.replace(/(<([a-z0-9]+)\b[^>]*\bdata-t="([a-z0-9_]+)"[^>]*>)([\s\S]*?)(<\/\2>)/g, (m, open, tag, k, body, close) => typeof T.es[k] === 'string' ? open + T.es[k] + close : m)
    .replace(/(<[^>]*\bdata-ta="([a-z0-9_]+)"[^>]*>)/g, (m, tag, k) => typeof T.es[k] === 'string' ? (/\baria-label="/.test(tag) ? tag.replace(/\baria-label="[^"]*"/, `aria-label="${S.esc(T.es[k])}"`) : tag) : m)
    .replace(/(<[^>]*\bdata-tp="([a-z0-9_]+)"[^>]*>)/g, (m, tag, k) => typeof T.es[k] === 'string' ? tag.replace(/\bplaceholder="[^"]*"/, `placeholder="${S.esc(T.es[k])}"`) : m);
  const local = h => h.replace(/>6\.80</g, '>6,80<').replace('>Loading <', '>Cargando <');
  const PG = require('./pages.js');
  const TPL = { en: EN, es: local(inEs(ES)) };
  const page = (lang, m) => S.withShare(S.withHead(TPL[lang], S.headBlock(m, lang)), m);

  // 4. the two indexable pages
  for (const lang of ['en', 'es']) {
    const m = { ...S.HOME[lang], share: lang === 'es' ? 'La superficie publicada de Gibraltar es un 40 % mayor que en 1901. ¿Y si no dejara de crecer?' : 'Gibraltar’s reported land area is 40% larger than in 1901. What if it never stopped growing?', url: ALT[lang], alt: ALT, xdefault: S.SITE, image: `${S.SITE}og/hook${lang === 'es' ? '-es' : ''}.jpg`, imageAlt: S.Q[lang] };
    // links to the content pages, in both languages, at the end of the text version
    const cue = h => lang === 'es' ? h.replace('<span id="cuet">Scroll to begin</span>', '<span id="cuet">Desliza para empezar</span>') : h;
    const withLinks = h => ['en', 'es'].reduce((x, l) => x.replace(new RegExp(`(<div lang="${l}"(?: hidden)?>[\\s\\S]*?</table>\\n)`), (_, a) => a + PG.homeLinks(l)), h);
    write(path.join(DIST, lang === 'es' ? 'es/index.html' : 'index.html'), cue(withLinks(page(lang, m))));
  }

  // 5. one static page per shared milestone (full experience, opens on that moment; not indexed)
  const MS = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/api/_lib/milestones.json'), 'utf8'));
  let nm = 0;
  for (const ms of MS) {
    if (!ms.slug) continue;                       // the opening screen is the home page
    for (const lang of ['en', 'es']) {
      const p = lang === 'es' ? ms.slugEs : ms.slug;
      const m = { title: S.Q[lang], desc: lang === 'es' ? ms.descEs : ms.desc, url: S.SITE + p, alt: { en: S.SITE + ms.slug, es: S.SITE + ms.slugEs },
        image: `${S.SITE}og/${ms.id}${lang === 'es' ? '-es' : ''}.jpg`, imageAlt: lang === 'es' ? ms.descEs : ms.desc, robots: 'noindex, follow' };
      write(path.join(DIST, p + '.html'), page(lang, m)); nm++;
    }
  }

  // 6. robots and sitemap: the home pages and the content pages. Town and milestone pages stay out
  write(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${S.SITE}sitemap.xml\n`);
  const today = new Date().toISOString().slice(0, 10);
  const url = l => `  <url><loc>${ALT[l]}</loc><lastmod>${today}</lastmod>${['en', 'es'].map(h => `<xhtml:link rel="alternate" hreflang="${h}" href="${ALT[h]}"/>`).join('')}<xhtml:link rel="alternate" hreflang="x-default" href="${S.SITE}"/></url>`;
  write(path.join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${url('en')}\n${url('es')}\n${PG.buildPages({ fonts: (html.match(/@font-face\{[^}]*\}/g) || []).join(''), extra: extra.replace(/<link rel="icon"[^\n]*\n/, '').replace(/<meta name="gr-[^>]*>/g, ''), noscript: (html.match(/<noscript><iframe[\s\S]*?<\/noscript>/) || [''])[0] })}</urlset>\n`);

  // 7. hosting config and the server functions' dependency
  write(path.join(DIST, 'vercel.json'), JSON.stringify(JSON.parse(fs.readFileSync(path.join(ROOT, 'src/vercel.json'), 'utf8')), null, 2));
  write(path.join(DIST, 'package.json'), JSON.stringify({ name: 'gibraltar-reclaimed', private: true, engines: { node: '>=20' }, dependencies: { '@napi-rs/canvas': require(path.join(ROOT, 'node_modules/@napi-rs/canvas/package.json')).version } }, null, 2));
  const manifest = { built: new Date().toISOString(), app: V, card: S.CARD_V, milestonePages: nm, towns: S.towns ? 8132 : 0 };
  write(path.join(DIST, 'build.json'), JSON.stringify(manifest, null, 2));
  console.log('dist ready', manifest);
})().catch(e => { console.error(e); process.exit(1); });
