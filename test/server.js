// Local stand-in for the host: serves dist/ the way vercel.json describes (clean URLs, the rewrites,
// the two functions, gzip). For testing only.   node test/server.js [port] [dist]
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), zlib = require('zlib');
const PORT = +(process.argv[2] || 8790), DIST = path.resolve(process.argv[3] || path.join(__dirname, '..', 'dist'));
const cfg = JSON.parse(fs.readFileSync(path.join(DIST, 'vercel.json'), 'utf8'));
const fn = { page: require(path.join(DIST, 'api/page.js')), og: require(path.join(DIST, 'api/og.js')) };
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.xml': 'application/xml', '.txt': 'text/plain', '.ttf': 'font/ttf' };
// vercel-style "/a/:x(re)" patterns to RegExp
const toRe = src => new RegExp('^' + src.replace(/\./g, '\\.').replace(/:(\w+)(\(([^)]+)\))?/g, (_, n, __, re) => `(?<${n}>${re ? re.replace(/\\\\/g, '\\') : '[^/]+'})`) + '$');
const rewrites = cfg.rewrites.map(r => ({ re: toRe(r.source), dest: r.destination }));
http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x'); let p = decodeURIComponent(u.pathname);
  for (const r of rewrites) { const m = p.match(r.re); if (m) { const d = r.dest.replace(/:(\w+)/g, (_, n) => encodeURIComponent(m.groups[n])); const du = new URL(d, 'http://x'); const name = du.pathname.split('/').pop(); req.url = du.pathname + du.search; return fn[name](req, res); } }
  if (p.startsWith('/api/')) { res.statusCode = 404; return res.end(); }
  let f = path.join(DIST, p);
  const cands = [f, f + '.html', path.join(f, 'index.html')];
  const hit = cands.find(c => c.startsWith(DIST) && fs.existsSync(c) && fs.statSync(c).isFile());
  if (!hit) { res.statusCode = 404; res.setHeader('Content-Type', TYPES['.html']); return res.end(fs.readFileSync(path.join(DIST, '404.html'))); }
  let body = fs.readFileSync(hit); const ext = path.extname(hit);
  res.setHeader('Content-Type', TYPES[ext] || 'application/octet-stream');
  for (const h of cfg.headers) if (toRe(h.source.replace('(.*)', ':rest(.*)')).test(p)) for (const kv of h.headers) res.setHeader(kv.key, kv.value);
  if (/\.(html|js|json|xml|txt|svg)$/.test(hit) && /gzip/.test(req.headers['accept-encoding'] || '')) { body = zlib.gzipSync(body, { level: 6 }); res.setHeader('Content-Encoding', 'gzip'); }
  res.setHeader('Content-Length', body.length); res.end(body);
}).listen(PORT, () => console.log('serving', DIST, 'on', PORT));
