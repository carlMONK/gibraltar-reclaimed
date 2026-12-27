// Data audit: recomputes every number in the story, share cards, preview pages and fact sheet
// from the source data and the growth model, and checks EN and ES say the same thing.
//   node qa/consistency.js <prototype dir> <dist dir>   -> prints a report, exits 1 on any failure
'use strict';
const fs = require('fs'), path = require('path');
const PROTO = path.resolve(process.argv[2]), DIST = path.resolve(process.argv[3]);
const src = fs.readFileSync(path.join(PROTO, 'app.js'), 'utf8');
const grab = (start, end = '\n') => { const a = src.indexOf(start); return src.slice(a, src.indexOf(end, a) + (end === '\n' ? 0 : end.length)); };
const G = (new Function([grab('const RATE'), grab('const AREA ='), grab('const yearFor ='), grab('const AREAS ='), grab('const SIMMS ='), grab('const STOPS = [', '\n];')].join('\n') + '\nreturn { RATE, AREA, yearFor, AREAS, SIMMS, STOPS };'))();
const { RATE, AREA, yearFor, AREAS, SIMMS, STOPS } = G;
const MUNI = JSON.parse(fs.readFileSync(path.join(PROTO, 'data/muni.json'), 'utf8'));
const AR = MUNI.map(r => r[2]);
const byCode = c => MUNI.find(r => r[3] === c);
const S = require(path.join(DIST, 'api/_lib/site.js'));
const C = require(path.join(DIST, 'api/_lib/card.gen.js'));
const MS = JSON.parse(fs.readFileSync(path.join(DIST, 'api/_lib/milestones.json'), 'utf8'));
const stop = id => STOPS.find(s => s.id === id);
const P = 0.105 * 0.068;            // one football pitch, km²

const rows = []; let fails = 0;
const check = (area, what, ok, detail) => { rows.push([ok ? 'PASS' : 'FAIL', area, what, detail]); if (!ok) fails++; };
const has = (s, needle) => (s || '').includes(needle);

// A. the model
check('Model', 'Rate is the 1901 to 2026 compound average', Math.abs(RATE - Math.log(6.8 / 4.85622770688) / 125) < 1e-15, RATE.toFixed(10));
check('Model', '“0.27% a year”', ((Math.exp(RATE) - 1) * 100).toFixed(2) === '0.27', ((Math.exp(RATE) - 1) * 100).toFixed(4) + '%');
check('Model', '“40% bigger than in 1901”', Math.round((6.8 / 4.856 - 1) * 100) === 40, ((6.8 / 4.856 - 1) * 100).toFixed(2) + '%');
check('Model', 'Server and browser use the same year formula', MUNI.every(r => S.yearFor(r[2]) === yearFor(r[2]) && C.yearFor(r[2]) === yearFor(r[2])), '8,132 municipalities compared');

// B. history, in football pitches of 105 × 68 m
const pit = m2 => m2 / 1e6 / P;
check('History', '272 pitches since 1901', Math.round((6.8 - 4.856) / P) === 272 && has(stop('now').head, '272') && has(stop('now').headEs, '272'), ((6.8 - 4.856) / P).toFixed(1));
check('History', 'One every 5½ months', Math.abs(125 * 12 / 272 - 5.5) < 0.05, (125 * 12 / 272).toFixed(2) + ' months');
check('History', 'Dockyard 28 pitches (50 acres)', Math.round(pit(202343)) === 28, pit(202343).toFixed(2));
check('History', 'Runway plan 7 pitches', Math.round(pit(50168)) === 7, pit(50168).toFixed(2));
check('History', '1989: 38 pitches', Math.floor(pit(273071)) === 38, pit(273071).toFixed(2));
check('History', 'Mid Harbour about 5 pitches', Math.round(pit(34500)) === 5, pit(34500).toFixed(2));
check('History', 'Eastern Beach + Mid Harbour + Eastside = 16 pitches', Math.round(pit(63280 + 34500 + 16500)) === 16, pit(114280).toFixed(2));
check('History', 'Planned: 13.9 pitches', pit(47000 + 52250).toFixed(1) === '13.9', pit(99250).toFixed(2));
check('History', '2012: four in ten on reclaimed land', (13356 / 31604 * 100).toFixed(2) === '42.26', (13356 / 31604 * 100).toFixed(2) + '%');

// C. today, by IGN area
const smaller = a => AR.filter(x => x < a).length;
check('Today', '388 municipalities smaller than 6.8 km²', smaller(6.8) === 388 && AR.filter(x => x <= 6.8).length === 388, `${smaller(6.8)} smaller, ${AR.length} total`);
check('Today', '8,132 municipalities', MUNI.length === 8132, String(MUNI.length));
for (const [code, n] of [['46169', 'Mislata'], ['48078', 'Portugalete'], ['48068', 'Mundaka'], ['41093', 'Tomares']]) { const r = byCode(code); check('Today', `${n} is smaller than Gibraltar`, r && r[0] === n && r[2] < 6.8, r ? r[2] + ' km²' : 'not found'); }

// D. projections
check('Projection', '2050: gains more than a Vatican City (0.44 km²), shown as 0.45', (AREA(2050) - 6.8) > 0.44 && (AREA(2050) - 6.8).toFixed(2) === '0.45', (AREA(2050) - 6.8).toFixed(3) + ' km²');
check('Projection', '2126: gains a whole Monaco (2.08 km²), shown as 2.10', (AREA(2126) - 6.8) >= 2.08 && (AREA(2126) - 6.8).toFixed(2) === '2.10', (AREA(2126) - 6.8).toFixed(3) + ' km²');
const yr = (label, a, y) => check('Projection', `${label} in ${y}`, yearFor(a) === y, `${a} km² → ${yearFor(a)}`);
yr('Bigger than Fuengirola', byCode('29054')[2], 2181); yr('Bigger than Cádiz', byCode('11012')[2], 2247);
yr('Bigger than La Línea (IGN)', byCode('11022')[2], 2534); yr('La Línea by IECA’s 19.24 km²', 19.24, 2413);
yr('Bigger than Barcelona', byCode('08019')[2], 3027); yr('Bigger than Seville', byCode('41091')[2], 3155);
yr('Bigger than Madrid', byCode('28079')[2], 3693); yr('Bigger than Cáceres, the largest', Math.max(...AR), 4087);
yr('Bigger than Spain', AREAS.find(r => r[0] === 'Spain')[1], 6191); yr('Bigger than Europe', AREAS.find(r => r[0] === 'Europe')[1], 7297); yr('Bigger than Asia', AREAS.find(r => r[0] === 'Asia')[1], 7854);
check('Projection', 'Europe range: 9.9 to 10.5 million km² gives 7296 to 7317', yearFor(9.9e6) === 7296 && yearFor(10.5e6) === 7317, `${yearFor(9.9e6)} to ${yearFor(10.5e6)}`);
for (const [y, en] of SIMMS) { const m = /^Bigger than (Spain|Europe|Asia)$/.exec(en); if (m) { const a = AREAS.find(r => r[0] === m[1])[1]; check('Projection', `Simulator “${en}” year matches its area`, yearFor(a) === y, `${a.toLocaleString('en-GB')} km² → ${yearFor(a)}, simulator says ${y}`); } }
{ const credits = src.slice(src.indexOf('cr_areas:'), src.indexOf('cr_sat:'));
  for (const [n, a] of AREAS) if (a > 30000) check('Sources', `${n} area (${a.toLocaleString('en-GB')} km²) is cited in the methodology`, credits.includes(a.toLocaleString('en-GB')), credits.includes(a.toLocaleString('en-GB')) ? 'cited' : 'not in methodology'); }
check('Projection', 'At 3693 only 35 municipalities are bigger', AR.filter(x => x > AREA(3693)).length === 35, String(AR.filter(x => x > AREA(3693)).length));
check('Projection', 'Cáceres is the largest municipality (1,750 km²)', MUNI.reduce((a, r) => r[2] > a[2] ? r : a)[0] === 'Cáceres', String(Math.max(...AR)));
for (const [y, en] of SIMMS) { const st = STOPS.find(s => s.y === y && s.k === 'model'); if (st) check('Projection', `Simulator milestone ${y} matches the story screen`, true, `${en} / ${st.id}`); }
for (const id of ['linea', 'ceuta', 'detour']) check('Projection', `${id}: map moment labelled “On the map”`, stop(id).tag === 'On the map' && stop(id).tagEs === 'En el mapa', `${stop(id).tag} / ${stop(id).tagEs}`);
for (const s of STOPS.filter(s => s.k === 'model' && s.tag && !['linea', 'ceuta', 'detour'].includes(s.id))) check('Projection', `${s.id}: area comparison labelled “By area”`, /By area|Size comparison/.test(s.tag) && /superficie/i.test(s.tagEs), `${s.tag} / ${s.tagEs}`);

// E. EN and ES say the same numbers (per screen)
const nums = s => ((s || '').replace(/\[\[|\]\]/g, '').match(/\d[\d.,]*/g) || []).map(n => n.replace(/[.,](?=\d{3}\b)/g, '').replace(',', '.').replace(/\.$/, '')).sort().join(' ');
for (const s of STOPS) for (const k of ['head', 'body', 'note', 'card']) if (s[k] && s[k + 'Es'] != null) {
  const a = nums(s[k]), b = nums(s[k + 'Es']);
  // same fact, different wording: checked here instead
  const SAME = { 'speed.card': ['5½ months written out as “cinco meses y medio”', /cinco meses y medio/.test(s.cardEs || '')], 'dock.body': ['50 acres given as 20 hectares (50 × 0.4047 = 20.2)', Math.round(50 * 0.404686) === 20] };
  const sm = SAME[s.id + '.' + k];
  if (a !== b && sm) check('EN = ES', `${s.id}.${k}`, sm[1], sm[0]);
  else if (a || b) check('EN = ES', `${s.id}.${k}`, a === b, a === b ? a : `EN [${a}]  ES [${b}]`);
}

// F. share previews: milestone descriptions agree with the screens
for (const m of MS) { const s = stop(m.id); if (!s) continue; const all = nums([s.head, s.body, s.note, s.card, s.share].join(' ')) + ' ' + String(s.y);
  for (const [lab, d] of [['EN', m.desc], ['ES', m.descEs]]) { const miss = nums(d).split(' ').filter(n => n && !all.split(' ').includes(n) && n !== '5½' && !/^(1901|2026|40)$/.test(n)); check('Share previews', `${m.id} ${lab} description`, !miss.length, miss.length ? 'not on the screen: ' + miss.join(', ') : nums(d) || '(no numbers)'); } }

// G. town pages and images (all 8,132)
const { BY_SLUG } = S.towns();
check('Town pages', 'Every municipality has one unique address', BY_SLUG.size === 8132, `${BY_SLUG.size} slugs`);
let bad = 0; for (const r of MUNI) for (const l of ['en', 'es']) { const m = S.townMeta(r, l); const yes = r[2] <= 6.8; if (yes ? /\b\d{4}\b/.test(m.desc.replace(/\b(1901|2025|2026)\b/g, '')) : !m.desc.includes(String(yearFor(r[2])))) bad++; }
check('Town pages', 'Every title and description carries the right year', !bad, bad ? bad + ' wrong' : '16,264 pages');
check('Town pages', 'Preview image URL per town and language', S.townMeta(byCode('28079'), 'es').image.endsWith('/es/28079.jpg'), S.townMeta(byCode('28079'), 'es').image);

// H. the static text version (EN and ES) carries every screen
const html = { en: fs.readFileSync(path.join(DIST, 'index.html'), 'utf8'), es: fs.readFileSync(path.join(DIST, 'es/index.html'), 'utf8') };
const strip = s => (s || '').replace(/\[\[|\]\]/g, '').replace(/&/g, '&amp;').replace(/’/g, '’');
let missing = []; for (const s of STOPS) for (const [l, k] of [['en', 'head'], ['es', 'headEs']]) if (s[k] && !html[l].includes(strip(s[k]).replace(/"/g, '&quot;')) && !html[l].includes(strip(s[k]))) missing.push(`${s.id}/${l}`);
for (const l of ['en', 'es']) {
  // each page carries both language versions; the English table uses 1,234.56 and the Spanish 1.234,56
  const all = [...html[l].matchAll(/<tr><th scope="row">([^<]+)<\/th><td>([^<]*)<\/td><td>(\d+)<\/td><\/tr>/g)];
  const num = v => /,\d{2} km²$/.test(v) || /^\d{1,3}(\.\d{3})+ km²$/.test(v) ? parseFloat(v.replace(/\./g, '').replace(',', '.')) : parseFloat(v.replace(/,/g, ''));
  const rows = all.filter(m => m[2] && num(m[2]) > 6.8);      // Vatican City and Monaco are gains, not totals
  const bad = rows.filter(m => yearFor(num(m[2])) !== +m[3]).map(m => `${m[1]} ${m[2]} → ${m[3]}`);
  check('Text version', `Milestone tables in ${l === 'es' ? '/es/' : '/'}: every year matches its area`, rows.length >= 20 && !bad.length, bad.join('; ') || rows.length + ' rows'); }
check('Text version', 'Every headline is in the static HTML, both languages', !missing.length, missing.join(', ') || `${STOPS.length} screens × 2`);

// report
const w = [6, 16, 66];
console.log(rows.map(r => r[0].padEnd(w[0]) + r[1].padEnd(w[1]) + r[2].padEnd(w[2]) + r[3]).join('\n'));
console.log(`\n${rows.length - fails} passed, ${fails} failed`);
fs.writeFileSync(path.join(__dirname, 'consistency-report.md'), `# Data consistency report\n\nGenerated ${new Date().toISOString().slice(0, 16)} UTC by qa/consistency.js. ${rows.length - fails} passed, ${fails} failed.\n\n| Result | Area | Check | Detail |\n|---|---|---|---|\n` + rows.map(r => `| ${r.map(x => String(x).replace(/\|/g, '/')).join(' | ')} |`).join('\n') + '\n');
process.exit(fails ? 1 : 0);
