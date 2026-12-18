// Niveau 1 : chance réelle contre chaque adversaire de la liste, selon l'étiquette
const { chromium } = require('playwright'); const path = require('path');
(async () => { const br = await chromium.launch(); const pg = await br.newPage(); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + path.join(__dirname, '..', 'index.html')); await pg.waitForTimeout(1500); await pg.addScriptTag({ path: path.join(__dirname, 'lib.js') });
 const res = await pg.evaluate(() => { const out = {};
  for (const L of [1, 2, 3]) { const agg = {}; for (let i = 0; i < 10; i++) { Math.random = seeded(hash('f' + L + i)); const b = newFighter('Z' + i, 'humain'); b.lvl = L; try { const R = rivalsFor(b);
    R.forEach((r, j) => { let w = 0; for (let k = 0; k < 40; k++) { Math.random = seeded(hash('x' + i + j + k)); if (simulate(b, r).at(-1).win === 0) w++; } const e = estimate(b, r); const key = j + ':' + r.lvl; (agg[key] = agg[key] || []).push([Math.round(w * 2.5), Math.round(e.p * 100)]); }); } catch (e) { return String(e) + e.stack; } }
   out[L] = Object.entries(agg).map(([k, v]) => k + ' réel ' + Math.round(v.reduce((a, x) => a + x[0], 0) / v.length) + ' est ' + Math.round(v.reduce((a, x) => a + x[1], 0) / v.length)); }
  return out; });
 console.log(JSON.stringify(res, null, 1)); console.log(errs); await br.close(); })();
