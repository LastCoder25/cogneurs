// capture image par image du coup d'arme par famille ; node shot_fam.js
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:390, height:844 }, deviceScaleFactor:1 }); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1800); await pg.evaluate(() => { ovEl.hidden = true; }); await pg.waitForTimeout(500);
 for (const W of ['v_w_arc4','v_w_poing2','v_w_fouet3']) {
  await pg.evaluate(async W => { speed = 1; const A = makeRival(30), B = makeRival(30); A.w = { [W]: 1 }; A.fw = [W]; A.ws = [W]; setFighters(A, B); await new Promise(r => setTimeout(r, 300)); window.__p = play({ k:'melee', a:0, d:1, w:W, hits:[{ r:'hit', dmg:9 }], hp:[A.hp, B.hp - 9], q:2 }); }, W);
  for (let i = 0; i < 8; i++) { await pg.waitForTimeout(90); const d = await pg.evaluate(() => cv.toDataURL('image/png')); require('fs').writeFileSync(`/tmp/fam_${W}_${i}.png`, Buffer.from(d.split(',')[1], 'base64')); }
  await pg.waitForTimeout(1200); }
 console.log(errs.slice(0,3)); await br.close(); })();
