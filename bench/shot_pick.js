const { chromium } = require('playwright'); const path = require('path');
(async () => { const br = await chromium.launch(); const errs = [];
 for (const w of [326, 360, 390]) { const pg = await br.newPage({ viewport:{ width:w, height:780 }, deviceScaleFactor:2 }); pg.on('pageerror', e => errs.push(String(e)));
  await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await pg.goto('file://' + path.join(__dirname, '..', 'index.html')); await pg.waitForTimeout(1200); await pg.addScriptTag({ path: path.join(__dirname, 'lib.js') });
  await pg.evaluate(() => { Math.random = seeded(hash('pk')); const C = [0,1,2].map(i => ({ b:newFighter('Zed' + i, 'humain'), pot:0 })); pickCandidate(C); });
  await pg.waitForTimeout(2500); await pg.screenshot({ path:'/tmp/pick_' + w + '.png' }); await pg.close(); }
 console.log(errs); await br.close(); })();
