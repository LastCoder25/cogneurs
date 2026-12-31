const { chromium } = require('playwright'); const path = require('path');
(async () => { const br = await chromium.launch(); const er = [];
 for (const w of [326, 360, 390]) { const pg = await br.newPage({ viewport:{ width:w, height:800 }, deviceScaleFactor:2 }); pg.on('pageerror', e => er.push(String(e)));
  await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await pg.goto('file://' + path.join(__dirname, '..', 'index.html')); await pg.waitForTimeout(1200); await pg.addScriptTag({ path: path.join(__dirname, 'lib.js') });
  await pg.evaluate(() => { ovEl.hidden = true; const b = __B.player(30, 'hasard'); b.name = 'Zed'; TRVREAL.on = true; expClsPick([b], () => {}, () => {}, '', ['tank:rempart'], undefined, 1); });
  await pg.waitForTimeout(800); await pg.screenshot({ path:'/tmp/xcr_' + w + '.png' }); await pg.close(); }
 console.log(er); await br.close(); })();
