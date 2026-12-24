// Builds the content pages from content/*.md into dist/, in English and Spanish. Called by scripts/build.js.
'use strict';
const fs = require('fs'), path = require('path');
const { marked } = require('marked');
const S = require('../src/api/_lib/site.js');
const ROOT = path.join(__dirname, '..'), C = path.join(ROOT, 'content'), DIST = path.join(ROOT, 'dist');
const J = f => JSON.parse(fs.readFileSync(path.join(C, f), 'utf8'));
const X = J('site.json'), SRC = J('sources.json'), MOD = '2026-12-24';
const day = (d, l) => new Intl.DateTimeFormat(l === 'es' ? 'es-ES' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(d));
const esc = S.esc, LI = { en: 0, es: 1 };
const url = (k, l) => k === 'home' ? (l === 'es' ? '/es/' : '/') : '/' + X.slugs[k][LI[l]];
const abs = (k, l) => S.SITE.replace(/\/$/, '') + url(k, l);
const parse = l => Object.fromEntries(fs.readFileSync(path.join(C, l + '.md'), 'utf8').split(/^=== /m).slice(1).map(b => {
  const [head, ...rest] = b.split(/^---$/m), m = { key: b[0], md: rest.join('---').trim() };
  for (const line of head.split('\n').slice(1)) { const i = line.indexOf(':'); if (i > 0) m[line.slice(0, i)] = line.slice(i + 1).trim(); }
  m.rel = (m.rel || '').split(','); return [m.key, m];
}));
const P = { en: parse('en'), es: parse('es') };
const W = {
  en: { home: 'Gibraltar Reclaimed', homeT: 'What if Gibraltar never stopped growing?', homeS: 'The interactive story', other: 'Español', rel: 'Read next', checked: 'Last checked', foot: 'An independent, non-commercial project.', all: 'All pages', skip: 'Skip to the content', menu: 'Pages',
    q: 'Type a municipality in Spain', ph: 'For example, Marbella', load: 'Loading the list…', none: 'No match. Try fewer letters.', yes: (n, a) => `Gibraltar is already bigger than ${n} (${a} km²).`, no: (n, a, y) => `${n} is bigger: ${a} km² against Gibraltar’s 6.8. On the homepage’s hypothetical growth rate, Gibraltar would pass it in ${y}.`, map: 'Satellite map of Gibraltar with the main reclamation projects marked', mapc: 'Where the main projects are. Positions are approximate. * Planned, not built.', mapcr: 'Imagery: Sentinel-2 cloudless by EOX, 2016, CC BY 4.0' },
  es: { home: 'Gibraltar Reclaimed', homeT: '¿Y si Gibraltar no dejara de crecer?', homeS: 'La historia interactiva', other: 'English', rel: 'Sigue leyendo', checked: 'Última revisión:', foot: 'Un proyecto independiente y no comercial.', all: 'Todas las páginas', skip: 'Ir al contenido', menu: 'Páginas',
    q: 'Escribe un municipio de España', ph: 'Por ejemplo, Marbella', load: 'Cargando la lista…', none: 'Sin resultados. Prueba con menos letras.', yes: (n, a) => `Gibraltar ya es más grande que ${n} (${a} km²).`, no: (n, a, y) => `${n} es más grande: ${a} km² frente a los 6,8 de Gibraltar. Al ritmo hipotético de la portada, Gibraltar lo adelantaría en ${y}.`, map: 'Mapa por satélite de Gibraltar con los principales rellenos señalados', mapc: 'Dónde están las obras principales. Las posiciones son aproximadas. * Previsto, sin construir.', mapcr: 'Imagen: Sentinel-2 cloudless de EOX, 2016, CC BY 4.0' }
};
const fig = (k, l) => { const i = X.img[k], [alt, cap, cr] = i[l];
  return `<figure><picture><source srcset="/img/p/${k}.webp" type="image/webp"><img src="/img/p/${k}.jpg" width="${i.w}" height="${i.h}" alt="${esc(alt)}" loading="lazy" decoding="async"></picture><figcaption>${esc(cap)} <a href="${esc(i.src)}">${esc(cr)}</a>${i.lic ? ` <a href="${i.lic}">${l === 'es' ? 'Licencia' : 'Licence'}</a>` : ''}</figcaption></figure>`; };
const map = l => { // rock.jpg covers lon -5.385..-5.310, lat 36.095..36.170; stretched back to true proportions
  const w = 1000, h = w / Math.cos(36.13 * Math.PI / 180), px = lo => (lo + 5.385) / .075 * w, py = la => (36.17 - la) / .075 * h;
  const x0 = 90, vw = 820, y0 = py(36.1555), y1 = py(36.1065);
  const pins = X.map.map(([k, la, lo, side, ly]) => { const x = px(lo), y = py(la), r = side === 'r', n = X.mapn[l][k], tx = r ? 660 : 290, Y = y + ly;
    return `<a href="${url(k, l)}"><path d="M${x.toFixed(0)} ${y.toFixed(0)}L${tx} ${Y.toFixed(0)}" stroke="#fff" stroke-width="2.5"/><circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="10" fill="#e8312a" stroke="#fff" stroke-width="3"/><text x="${r ? tx + 8 : tx - 8}" y="${(Y + 11).toFixed(0)}" text-anchor="${r ? 'start' : 'end'}">${esc(n)}</text></a>`; }).join('');
  return `<figure class="map"><svg viewBox="${x0} ${y0.toFixed(0)} ${vw} ${(y1 - y0).toFixed(0)}" role="group" aria-label="${esc(W[l].map)}"><image href="/img/rock.jpg" x="0" y="0" width="${w}" height="${h.toFixed(0)}" preserveAspectRatio="none"/>${pins}</svg><figcaption>${W[l].mapc} <a href="https://s2maps.eu">${W[l].mapcr}</a></figcaption></figure>`; };
const tool = l => { const w = W[l], f = g => g.toString().replace(/</g, '\\x3c');
  return `<div class="tool"><label for="q">${w.q}</label><input id="q" type="search" autocomplete="off" placeholder="${esc(w.ph)}"><ul id="r" hidden></ul><p id="o" role="status" aria-live="polite"></p></div>
<script>(()=>{const q=document.getElementById('q'),r=document.getElementById('r'),o=document.getElementById('o'),yes=${f(w.yes)},no=${f(w.no)},fmt=a=>a.toLocaleString('${l === 'es' ? 'es-ES' : 'en-GB'}');let D,p;
const n=s=>s.normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase().trim(),load=()=>p||(p=fetch('/data/muni.json').then(x=>x.json()).then(d=>{D=d.map(x=>[x[0],x[1],x[2],n(x[0])])}));
const show=async()=>{const v=n(q.value);if(v.length<2){r.hidden=true;return}if(!D){o.textContent='${w.load}';await load();o.textContent=''}const m=D.filter(x=>x[3].includes(v)).sort((a,b)=>(b[3]===v)-(a[3]===v)||(b[3].startsWith(v))-(a[3].startsWith(v))||a[0].length-b[0].length).slice(0,6);r.replaceChildren(...m.map(x=>{const li=document.createElement('li'),b=document.createElement('button');b.type='button';b.textContent=x[0]+' ('+x[1]+')';b.onclick=()=>{r.hidden=true;q.value=x[0];o.textContent=x[2]<=6.8?yes(x[0],fmt(x[2])):no(x[0],fmt(x[2]),Math.ceil(2026+Math.log(x[2]/6.8)/${S.RATE}))};li.append(b);return li}));r.hidden=!m.length;o.textContent=m.length?'':'${w.none}'};
q.addEventListener('focus',load);q.addEventListener('input',show)})()</script>`; };
const CSS = `:root{color-scheme:dark;--bg:#0b2457;--deep:#071a40;--ink:#f2f6fc;--dim:rgba(242,246,252,.84);--red:#e8312a;--line:rgba(242,246,252,.28);--ui:"IBM Plex Sans Condensed",system-ui,sans-serif}
*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:var(--bg);color:var(--ink);font:400 19px/1.55 var(--ui)}a{color:var(--ink);text-decoration-color:#ff7a73;text-underline-offset:3px}a:hover{text-decoration-thickness:2px}:focus-visible{outline:3px solid #ff7a73;outline-offset:2px}
.skip{position:absolute;left:-999px}.skip:focus{left:8px;top:8px;background:#fff;color:#000;padding:10px;z-index:9}
header.t{background:var(--deep);border-bottom:3px solid var(--red)}header.t div{max-width:1040px;margin:auto;padding:14px 20px;display:flex;gap:18px;align-items:center;justify-content:space-between}header.t a{font-weight:600;font-size:15px;text-decoration:none;padding:8px 0}header.t .b{letter-spacing:.12em;text-transform:uppercase;font-weight:700}header.t nav{display:flex;gap:18px}
main{max-width:1040px;margin:auto;padding:26px 20px 60px}article{max-width:720px}.bc{font-size:15px;color:var(--dim);margin:0 0 14px}h1{font:700 clamp(36px,8vw,60px)/1.04 var(--ui);letter-spacing:-.01em;margin:0 0 18px;text-wrap:balance}h1+p{font-size:22px;line-height:1.45}h2{font:700 30px/1.15 var(--ui);margin:46px 0 12px;padding-top:16px;border-top:2px solid var(--ink)}p{margin:0 0 16px}li{margin:0 0 8px}ul{padding-left:22px}
.tw{overflow-x:auto;margin:20px 0;border-top:1px solid var(--line)}table{border-collapse:collapse;width:100%;font-size:17px;line-height:1.35}th,td{text-align:left;padding:10px 14px 10px 0;border-bottom:1px solid var(--line);vertical-align:top}thead th{font-size:15px;color:var(--dim);font-weight:600}thead th:empty{padding:0;border:0}td{font-variant-numeric:tabular-nums;overflow-wrap:break-word}@media(max-width:600px){.st thead{position:absolute;left:-9999px}.st table,.st tbody,.st tr,.st td{display:block}.st tr{padding:12px 0;border-bottom:1px solid var(--line)}.st td{border:0;padding:2px 0;display:grid;grid-template-columns:38% 1fr;gap:12px}.st td::before{content:attr(data-l);color:var(--dim);font-size:15px}.st td:first-child{display:block;font-weight:600;font-size:18px;margin-bottom:4px}.st td:first-child::before{content:none}.st td:empty{display:none}}
figure{margin:26px 0}figure img,figure svg{display:block;width:100%;height:auto;background:var(--deep)}figcaption{font-size:15px;color:var(--dim);margin-top:8px}.map text{font:600 31px var(--ui);fill:#fff;paint-order:stroke;stroke:#071a40;stroke-width:6px}
.tool{background:var(--deep);border:1px solid var(--line);padding:20px;margin:22px 0}.tool label{display:block;font-weight:600;margin-bottom:8px}.tool input{width:100%;font:inherit;padding:12px;background:#fff;color:#0b2457;border:0}.tool ul{list-style:none;margin:0;padding:0}.tool li{margin:0;border-bottom:1px solid var(--line)}.tool button{all:unset;cursor:pointer;display:block;padding:11px 4px;width:100%}.tool button:focus-visible{outline:3px solid #ff7a73}#o{margin:14px 0 0;font-size:21px;font-weight:600;min-height:1.4em}
.rel{margin-top:56px}.rel ul{list-style:none;padding:0;display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(230px,1fr))}.rel li{margin:0;background:var(--deep);border-left:3px solid var(--red)}.rel a{display:block;padding:16px;text-decoration:none;font-weight:600;line-height:1.3}.rel span{display:block;font-weight:400;font-size:16px;color:var(--dim);margin-top:6px}.ck{font-size:15px;color:var(--dim);margin-top:36px}
footer{background:var(--deep);padding:34px 20px 50px;font-size:16px}footer>div{max-width:1040px;margin:auto}footer .g{display:grid;gap:26px;grid-template-columns:repeat(auto-fit,minmax(210px,1fr))}footer h3{font-size:15px;margin:0 0 8px;color:var(--dim)}footer ul{list-style:none;padding:0;margin:0}footer li{margin:0}footer li a{display:inline-block;padding:7px 0;text-decoration:none}footer li a:hover{text-decoration:underline}@media(max-width:520px){header.t nav a:first-child{display:none}header.t .b{font-size:13px}}`;
const short = (k, l) => k === 'home' ? W[l].homeT : P[l][k].title;
const groups = l => X.groups[l].map(([h, ks]) => `<div><h3>${h}</h3><ul>${ks.map(k => `<li><a href="${url(k, l)}">${esc(P[l][k].title)}</a></li>`).join('')}</ul></div>`).join('');
// block added to the home pages' text section, so people and crawlers can reach every page
const homeLinks = l => `<h3>${l === 'es' ? 'La historia completa' : 'The full story'}</h3>\n<ul class="tx more">${X.order.map(k => `<li><h4><a href="${url(k, l)}">${esc(P[l][k].title)}</a></h4><p>${esc(P[l][k].short)}.</p></li>`).join('')}</ul>\n`;
function render(k, l, fonts, extra, noscript) {
  const p = P[l][k], w = W[l], o = l === 'es' ? 'en' : 'es', hero = X.hero[k];
  let md = p.md.replace(/\]\(@(\w+)\)/g, (_, x) => { if (x !== 'home' && !X.slugs[x]) throw new Error('bad page ' + x); return `](${url(x, l)})`; })
    .replace(/\]\(~(\w+)\)/g, (_, x) => { if (!SRC[x]) throw new Error('bad source ' + x); return `](<${SRC[x]}>)`; });
  let html = marked.parse(md, { gfm: true }).replace(/<p>!img (\w+)<\/p>/g, (_, x) => fig(x, l)).replace(/<p>!map<\/p>/, map(l)).replace(/<p>!tool<\/p>/, () => tool(l))
    .replace(/<table>[\s\S]*?<\/table>/g, t => {
      const hs = [...t.matchAll(/<th[^>]*>([\s\S]*?)<\/th>/g)].map(x => x[1].replace(/<[^>]+>/g, '')), st = hs.length > 2;
      const b = t.replace(/<tr>([\s\S]*?)<\/tr>/g, r => { let i = 0; return r.replace(/<td>([\s\S]*?)<\/td>/g, (_, c) => `<td data-l="${hs[i++] || ''}">${c && `<span>${c}</span>`}</td>`); });
      return `<div class="tw${st ? ' st' : ''}">${(st ? b : t).replace(/<th>/g, '<th scope="col">')}</div>`; });
  const text = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ');
  const org = { '@type': 'Organization', '@id': S.SITE + '#org', name: 'Gibraltar Reclaimed', url: S.SITE, email: 'hello@gibraltarreclaimed.com' };
  const g = [org, { '@type': k === 'F' ? 'AboutPage' : k === 'E' || k === 'G' ? 'WebPage' : 'Article', '@id': abs(k, l) + '#page', url: abs(k, l), mainEntityOfPage: abs(k, l), headline: p.title, name: p.title, description: p.desc, inLanguage: l, datePublished: MOD, dateModified: p.updated || MOD, author: { '@id': S.SITE + '#org' }, publisher: { '@id': S.SITE + '#org' }, image: `${S.SITE}og/p/${k}-${l}.jpg`, isAccessibleForFree: true },
    { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: w.home, item: abs('home', l) }, { '@type': 'ListItem', position: 2, name: p.title, item: abs(k, l) }] }];
  if (k === 'E') g.push({ '@type': 'Dataset', name: l === 'es' ? 'Rellenos de Gibraltar, de la década de 1890 a 2017' : 'Gibraltar land reclamation, 1890s to 2017', description: p.desc, url: abs(k, l), creator: { '@id': S.SITE + '#org' }, isAccessibleForFree: true, dateModified: p.updated || MOD, spatialCoverage: 'Gibraltar', distribution: [{ '@type': 'DataDownload', encodingFormat: 'text/csv', contentUrl: S.SITE + 'data/gibraltar-reclamation.csv' }] });
  const t = p.title.length > 44 ? p.title : p.title + ' | Gibraltar Reclaimed';
  const head = S.headBlock({ title: t, desc: p.desc, url: abs(k, l), alt: { en: abs(k, 'en'), es: abs(k, 'es') }, xdefault: abs(k, 'en'), image: `${S.SITE}og/p/${k}-${l}.jpg`, imageAlt: p.title }, l).replace(/<!--\/?META-->/g, '').replace('content="website"', 'content="article"');
  const page = `<!DOCTYPE html>
<html lang="${l}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
${head}
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><meta name="theme-color" content="#071a40">
<link rel="preload" href="/fonts/IBMPlexSansCondensed-Bold-Latin1.woff2" as="font" type="font/woff2" crossorigin>
<style>${fonts}${CSS}</style>
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': g }).replace(/</g, '\\u003c')}</script>
${extra}</head><body>${noscript}
<a class="skip" href="#c">${w.skip}</a>
<header class="t"><div><a class="b" href="${url('home', l)}">Gibraltar Reclaimed</a><nav aria-label="${w.menu}"><a href="#all">${w.all}</a><a href="${url(k, o)}" hreflang="${o}" lang="${o}">${w.other}</a></nav></div></header>
<main id="c"><p class="bc"><a href="${url('home', l)}">${w.home}</a> / ${esc(p.title)}</p><article><h1>${esc(p.title)}</h1>
${html}<p class="ck">${w.checked} ${day(p.updated || MOD, l)}. <a href="${url('F', l)}">${l === 'es' ? 'Quiénes somos y correcciones' : 'About us and corrections'}</a>.</p></article>
<nav class="rel" aria-label="${w.rel}"><h2>${w.rel}</h2><ul>${p.rel.map(x => `<li><a href="${url(x, l)}">${esc(short(x, l))}<span>${esc(x === 'home' ? w.homeS : P[l][x].short)}</span></a></li>`).join('')}</ul></nav></main>
<footer id="all"><div><div class="g">${groups(l)}</div><p style="margin:28px 0 0">${w.foot} <a href="mailto:hello@gibraltarreclaimed.com">hello@gibraltarreclaimed.com</a></p></div></footer>
</body></html>`;
  return { page, words: text.split(/\s+/).length };
}
function buildPages({ fonts, extra, noscript }) {
  fs.cpSync(path.join(C, 'img'), path.join(DIST, 'img/p'), { recursive: true });
  if (fs.existsSync(path.join(C, 'og'))) fs.cpSync(path.join(C, 'og'), path.join(DIST, 'og/p'), { recursive: true });
  fs.copyFileSync(path.join(C, 'gibraltar-reclamation.csv'), path.join(DIST, 'data/gibraltar-reclamation.csv'));
  let sm = '';
  for (const k of X.order) for (const l of ['en', 'es']) {
    const { page } = render(k, l, fonts, extra, noscript), f = path.join(DIST, X.slugs[k][LI[l]] + '.html');
    fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, page);
    sm += `  <url><loc>${abs(k, l)}</loc><lastmod>${P[l][k].updated || MOD}</lastmod>${['en', 'es'].map(h => `<xhtml:link rel="alternate" hreflang="${h}" href="${abs(k, h)}"/>`).join('')}<xhtml:link rel="alternate" hreflang="x-default" href="${abs(k, 'en')}"/></url>\n`;
  }
  return sm;
}
module.exports = { buildPages, homeLinks, P, X };
