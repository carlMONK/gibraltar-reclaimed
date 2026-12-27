// Builds the static, structured HTML version of the story (EN + ES) from STOPS and injects it into index.html
const fs = require('fs');
const P = require('path').resolve(process.argv[2] || require('path').join(__dirname, '..', 'source')) + '/';
const src = fs.readFileSync(P + 'app.js', 'utf8');
const a = src.indexOf('const STOPS = ['), b = src.indexOf('\n];', a) + 3;
eval(src.slice(a, b).replace('const STOPS', 'global.STOPS'));
const R = 0.0026932853413011073, A = y => 6.8 * Math.exp(R * (y - 2026));
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const clean = s => (s || '').replace(/\[\[(.*?)\]\]/g, '$1');
const SECT = { hook: 0, plans: 1, turn: 2, sim: 3 };
const L = {
  en: { h: 'What if Gibraltar never stopped growing?', lead: 'The whole story as text, screen by screen, with its sources. Up to 2026, it uses published figures. It also has a few planned sizes and sums of our own, and both are marked. Everything after is a hypothetical projection at Gibraltar’s average growth rate since 1901, 0.27% a year.',
    secs: ['History', 'Today', 'The hypothetical future', 'Simulator'], src: 'Sources and method', hyp: 'Hypothetical projection',
    hook: ['What if Gibraltar never stopped growing?', 'Its reported land area has grown by 40% since 1901.'],
    data: 'Milestones in the projection', cols: ['Milestone', 'Comparison area', 'Year'], sim: 'Pick any year from 2026 to 7854, or search any of Spain’s 8,132 municipalities, to see how big Gibraltar would be.',
    life: p => `+${p} more football pitches than today`, area: x => `Projected area: ${x} km²`, loc: 'en-GB' },
  es: { h: '¿Y si Gibraltar no dejara de crecer?', lead: 'Toda la historia en texto, pantalla a pantalla, con sus fuentes. Hasta 2026 usa cifras publicadas, más algunas superficies previstas y cálculos nuestros, que van indicados. Todo lo posterior es una proyección hipotética al ritmo medio de crecimiento de Gibraltar desde 1901, un 0,27 % al año.',
    secs: ['Historia', 'Hoy', 'El futuro hipotético', 'Simulador'], src: 'Fuentes y metodología', hyp: 'Proyección hipotética',
    hook: ['¿Y si Gibraltar no dejara de crecer?', 'Su superficie publicada ha crecido un 40 % desde 1901.'],
    data: 'Hitos de la proyección', cols: ['Hito', 'Superficie de referencia', 'Año'], sim: 'Elige cualquier año entre 2026 y 7854, o busca cualquiera de los 8.132 municipios de España, para ver lo grande que sería Gibraltar.',
    life: p => `+${p} campos de fútbol más que hoy`, area: x => `Superficie proyectada: ${x} km²`, loc: 'es-ES' }
};
const MS = [
  ['Vatican City', 'Ciudad del Vaticano', 0.44, 2050], ['Monaco', 'Mónaco', 2.08, 2126], ['Fuengirola', 'Fuengirola', 10.31, 2181], ['Cádiz', 'Cádiz', 12.30, 2247],
  ['Outline reaches the centre of La Línea', 'El contorno llega al centro de La Línea', null, 2333], ['La Línea de la Concepción', 'La Línea de la Concepción', 26.67, 2534],
  ['Barcelona', 'Barcelona', 100.68, 3027], ['Seville', 'Sevilla', 142.00, 3155], ['Madrid', 'Madrid', 605.77, 3693], ['Outline reaches Ceuta, Africa', 'El contorno llega a Ceuta, África', null, 3757],
  ['Outline reaches Morocco', 'El contorno llega a Marruecos', null, 3903], ['Cáceres, the largest municipality', 'Cáceres, el municipio más grande', 1750.23, 4087],
  ['Spain', 'España', 505990, 6191], ['Europe', 'Europa', 9948000, 7297], ['Asia', 'Asia', 44568500, 7854]];
function build(lg) {
  const T = L[lg], es = lg === 'es', g = (s, k) => (es ? s[k + 'Es'] : null) ?? s[k];
  const fmt = (x, d) => x.toLocaleString(T.loc, { minimumFractionDigits: d, maximumFractionDigits: d });
  let h = `<div lang="${lg}"${es ? ' hidden' : ''}>\n<h2 id="text-h-${lg}">${esc(T.h)}</h2>\n<p class="tx-lead">${esc(T.lead)}</p>\n`;
  let open = false, n = 0;
  for (const s of STOPS) {
    if (s.id === 'reveal') continue;
    if (s.id in SECT) { if (open) h += '</ol>\n'; h += `<h3>${esc(T.secs[SECT[s.id]])}</h3>\n<ol class="tx" start="${n + 1}">\n`; open = true; }
    n++;
    const hyp = s.k === 'model';
    const date = s.id === 'sim' ? '2026–7854' : (s.date || String(s.y));
    const tag = hyp ? T.hyp + (g(s, 'tag') ? ' · ' + g(s, 'tag') : '') : (g(s, 'tag') || '');
    const head = s.id === 'hook' ? T.hook[0] : clean(g(s, 'head'));
    const body = s.id === 'hook' ? T.hook[1] : s.id === 'sim' ? T.sim : clean(g(s, 'body'));
    let fig = '';
    if (s.num) fig = [g(s, 'nump'), g(s, 'num'), g(s, 'numu')].filter(Boolean).join(' ');
    else if (s.life) fig = T.life(Math.round((A(s.y) - 6.8) * 1e6 / 7140));
    else if (hyp && s.y > 2026 && !s.sim) { const x = A(s.y); fig = T.area(x < 100 ? fmt(x, 2) : x < 1e6 ? fmt(Math.round(x), 0) : (es ? fmt(x / 1e6, 1) + ' millones de' : fmt(x / 1e6, 1) + ' million')); }
    h += `<li${hyp ? ' class="h"' : ''}><p class="tx-d"><time>${esc(date)}</time>${tag ? ` · ${esc(tag)}` : ''}</p><h4>${esc(head)}</h4>`;
    if (body) h += `<p>${esc(body)}</p>`;
    if (fig && s.id !== 'hook') h += `<p class="tx-f">${esc(fig)}</p>`;
    const note = g(s, 'note');
    if (note || (s.src && s.src.length)) {
      h += `<details><summary>${esc(T.src)}</summary>`;
      if (note) h += `<p>${esc(note)}</p>`;
      if (s.src && s.src.length) h += '<ul>' + s.src.map(([nm, u]) => `<li><a href="${esc(u)}" rel="noopener">${esc(nm)}</a></li>`).join('') + '</ul>';
      h += '</details>';
    }
    h += '</li>\n';
  }
  h += '</ol>\n';
  h += `<h3>${esc(T.data)}</h3>\n<table class="tx-t"><thead><tr>${T.cols.map(c => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>\n`;
  for (const [en, esn, ar, y] of MS) h += `<tr><th scope="row">${esc(es ? esn : en)}</th><td>${ar == null ? '' : fmt(ar, ar >= 1000 ? 0 : 2) + ' km²'}</td><td>${y}</td></tr>\n`;
  h += '</tbody></table>\n</div>\n';
  return h;
}
const html = `<!--TEXT--><section id="text" aria-labelledby="text-h-en">\n${build('en')}${build('es')}</section><!--/TEXT-->`;
let idx = fs.readFileSync(P + 'index.html', 'utf8');
if (idx.includes('<!--TEXT-->')) idx = idx.replace(/<!--TEXT-->[\s\S]*?<!--\/TEXT-->/, html);
else idx = idx.replace('<h3 data-t="sources_h" style="margin-top:0">Sources and method</h3>', html + '\n    <h3 data-t="sources_h">Sources and method</h3>');
idx = idx.replace(/\s*<details><summary data-t="sum1">Read the whole timeline<\/summary><ol id="textline"><\/ol><\/details>/, '');
fs.writeFileSync(P + 'index.html', idx);
console.log('ok', html.length);
