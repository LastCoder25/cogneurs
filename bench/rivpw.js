// Liste d'adversaires centrée sur le ⚡ : temps de génération et chance de victoire réelle par rang
const { chromium } = require('playwright'); const path = require('path');
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:390, height:800 } }); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + path.join(__dirname, '..', 'index.html')); await pg.waitForTimeout(1500); await pg.addScriptTag({ path: path.join(__dirname, 'lib.js') });
 const res = await pg.evaluate(() => { Math.random = seeded(hash('rivpw')); const out = [];
  for (const L of [12, 30, 60]) for (const prof of ['hasard', 'tank']) { const b = __B.player(L, prof); b.name = 'T' + L; rivalGear && 0; const t0 = performance.now(); const P = power(b); const t1 = performance.now(); const R = rivalsFor(b); const t2 = performance.now();
   out.push({ L, prof, P, tPower:Math.round(t1 - t0), tList:Math.round(t2 - t1), lv:R.map(r => r.lvl), p:R.map(r => Math.round(100*estimate(b, r).p)) }); }
  return out; });
 res.forEach(r => console.log(JSON.stringify(r))); console.log(errs); await br.close(); })();
