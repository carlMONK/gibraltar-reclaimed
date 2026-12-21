// Pulls the share-card drawing code out of app.js so the server renders town previews with
// exactly the same layout, strings and maths as the browser. Run by build.js; do not edit card.gen.js.
const fs = require('fs');
const src = fs.readFileSync(process.argv[2], 'utf8');
function block(start) {
  const i = src.indexOf(start); if (i < 0) throw new Error('missing ' + start);
  let j = src.indexOf('{', i), d = 0;
  for (let k = j; k < src.length; k++) { const c = src[k]; if (c === '{') d++; else if (c === '}') { d--; if (!d) { let e = k + 1; while (src[e] === ';') e++; return src.slice(i, e); } } }
  throw new Error('unbalanced ' + start);
}
const line = start => { const i = src.indexOf(start); if (i < 0) throw new Error('missing ' + start); return src.slice(i, src.indexOf('\n', i)); };
const parts = [
  line('const RATE = '), line('const AREA = '), line('const SCALE = '), line('const HULL = '), line('const BASE = '),
  block('const T = {'), line('const t = k =>'), line('const yearFor = '),
  line('const clamp = '), line('const gibRing = '), line('function drawRing('), block('function silDraw('),
  line('const FONTS = '), line('function wrap('), block('function wrapB('), block('function fitText('), line('function ellipsize('),
  block('function townCard('),
];
const out = `// GENERATED from app.js by scripts/extract-card.js. Do not edit by hand.
'use strict';
let lang = 'en'; const theme = 'c';
const loc = () => lang === 'es' ? 'es-ES' : 'en-GB';
${parts.join('\n')}
const link = m => BASE + (lang === 'es' ? m.slugEs : m.slug);
module.exports = { setLang: l => { lang = l; }, townCard, yearFor, AREA, RATE, t: k => t(k) };
`;
fs.writeFileSync(process.argv[3], out);
console.log('card.gen.js', out.length, 'bytes');
