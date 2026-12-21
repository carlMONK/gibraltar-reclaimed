// /your-town/<slug> and /es/tu-pueblo/<slug>
// Serves the full experience (no redirect) with that town's title, description and preview image in the <head>,
// so WhatsApp, Facebook, X and LinkedIn show the right card, and the app opens straight on the comparison.
'use strict';
const fs = require('fs');
const path = require('path');
const S = require('./_lib/site.js');

const ROOTDIR = [path.join(__dirname, '..'), process.cwd()].find(d => fs.existsSync(path.join(d, 'index.html')));
const TPL = {};
const tpl = lang => TPL[lang] || (TPL[lang] = fs.readFileSync(path.join(ROOTDIR, lang === 'es' ? 'es/index.html' : 'index.html'), 'utf8'));

module.exports = (req, res) => {
  const u = new URL(req.url, 'http://x');
  const lang = u.searchParams.get('lang') === 'es' ? 'es' : 'en';
  const slug = (u.searchParams.get('slug') || '').toLowerCase().replace(/\/+$/, '');
  const { BY_SLUG } = S.towns();
  const r = BY_SLUG.get(slug);
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (!r) {
    res.statusCode = 404;
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=3600');
    const m = { title: lang === 'es' ? 'Municipio no encontrado' : 'Town not found', desc: S.HOME[lang].desc, url: S.SITE + (lang === 'es' ? 'es/' : ''), image: `${S.SITE}og/hook${lang === 'es' ? '-es' : ''}.jpg`, robots: 'noindex, follow' };
    return res.end(S.withShare(S.withHead(tpl(lang), S.headBlock(m, lang)), m));
  }
  const m = S.townMeta(r, lang);
  let html = S.withShare(S.withHead(tpl(lang), S.headBlock(m, lang)), m);
  html = S.withLead(html, m.body, lang);
  res.statusCode = 200;
  // the CDN keeps each town page until the next deploy; browsers always revalidate
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=31536000, stale-while-revalidate=86400');
  res.end(html);
};
