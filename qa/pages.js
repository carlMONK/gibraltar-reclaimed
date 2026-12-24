// Checks every built content page: metadata, one h1, hreflang pairs, canonical, schema, images, internal links in and out.
//   node qa/pages.js dist
const fs = require('fs'), path = require('path'), D = process.argv[2] || 'dist', H = 'https://gibraltarreclaimed.com';
const sm = [...fs.readFileSync(D + '/sitemap.xml', 'utf8').matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1].replace(H, '') || '/');
let bad = 0; const err = (u, m) => { bad++; console.log('FAIL', u, m); }, inn = {}, T = {}, DS = {};
const file = u => { u = u.split(/[?#]/)[0]; const f = path.join(D, decodeURI(u)); return [f, f + '.html', path.join(f, 'index.html')].find(x => fs.existsSync(x) && fs.statSync(x).isFile()); };
const read = u => fs.readFileSync(file(u), 'utf8');
for (const u of sm) {
  if (!file(u)) { err(u, 'missing file'); continue; }
  const h = read(u), g = r => (h.match(r) || [])[1], t = g(/<title>(.*?)<\/title>/s), d = g(/<meta name="description" content="(.*?)"/s);
  if (!t || T[t]) err(u, 'title missing or repeated'); T[t] = 1; if (!d || DS[d]) err(u, 'description missing or repeated'); DS[d] = 1;
  if ((h.match(/<h1[\s>]/g) || []).length !== 1) err(u, 'h1 count ' + (h.match(/<h1[\s>]/g) || []).length);
  const c = g(/rel="canonical" href="(.*?)"/); if (c !== H + u && c !== H + u.replace(/\/$/, '')) err(u, 'canonical ' + c);
  if (/noindex/.test(h)) err(u, 'noindex');
  for (const [, l, x] of h.matchAll(/rel="alternate" hreflang="(.*?)" href="(.*?)"/g)) { const p = x.replace(H, '') || '/'; if (!file(p)) err(u, 'hreflang ' + x); else if (l !== 'x-default' && !read(p).includes(`href="${H + (u === '/' ? '/' : u)}"`)) err(u, 'hreflang not returned by ' + p); }
  for (const [, j] of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) try { JSON.parse(j); } catch (e) { err(u, 'schema ' + e.message); }
  const og = g(/property="og:image" content="(.*?)"/); if (!og || (!og.includes('/api/') && !file(og.replace(H, '')))) err(u, 'og image ' + og);
  for (const [i] of h.matchAll(/<img [^>]*>/g)) { if (!/alt="/.test(i)) err(u, 'alt missing'); const s = i.match(/src="(\/[^"]+)"/); if (s && !file(s[1])) err(u, 'image ' + s[1]); }
  const body = h.replace(/<footer[\s\S]*?<\/footer>/, ''), seen = new Set();
  for (const [, x] of h.matchAll(/<a [^>]*href="(\/[^"#]*)[^"]*"/g)) if (!file(x) && !x.startsWith('/api') && !/^\/(es\/)?(vs|m|town)\b/.test(x)) err(u, 'dead link ' + x);
  for (const [, x] of body.matchAll(/<a [^>]*href="(\/[^"#]*)[^"]*"/g)) seen.add(x); seen.delete(u); for (const x of seen) inn[x] = (inn[x] || 0) + 1;
  if (h.includes('—') && u !== '/' && u !== '/es' && u !== '/es/') err(u, 'em dash'); if (/\]\(|\(@|\(~|!img|!map|!tool/.test(h.replace(/<script[\s\S]*?<\/script>/g, ''))) err(u, 'raw token');
}
for (const u of sm) console.log(String(inn[u] || 0).padStart(3), 'pages link here outside the footer:', u);
console.log(bad ? bad + ' problems' : 'All ' + sm.length + ' pages pass'); process.exit(bad ? 1 : 0);
