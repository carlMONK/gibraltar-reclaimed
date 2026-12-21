// Renders the preview image for every municipality in both languages (16,264 images) and reports failures,
// missing outlines, slowest render and largest file. Nothing is written to disk.   node qa/render-all.js <dist>
const path = require('path'); const D = path.resolve(process.argv[2]);
const og = require(path.join(D, 'api/og.js')); const S = require(path.join(D, 'api/_lib/site.js'));
const { MUNI } = S.towns(); let n = 0, fail = [], noGeo = [], tmax = 0, smax = 0, tsum = 0, smaxW = '';
(async () => { for (const r of MUNI) { if (!S.geoFor(r)) noGeo.push(r[3]); for (const l of ['en', 'es']) { const t = Date.now(); try { const b = await og.render(r, l); const dt = Date.now() - t; tsum += dt; tmax = Math.max(tmax, dt); if (b.length > smax) { smax = b.length; smaxW = r[0] + ' ' + l; } n++; } catch (e) { fail.push(r[3] + ' ' + l + ': ' + e.message); } } }
console.log(JSON.stringify({ rssMB: process.memoryUsage().rss / 1e6 | 0, rendered: n, failed: fail.length, failures: fail.slice(0, 10), missingOutline: noGeo.length, missingCodes: noGeo.slice(0, 20), avgMs: Math.round(tsum / n), maxMs: tmax, maxKB: Math.round(smax / 1024), largest: smaxW }, null, 1)); })();
