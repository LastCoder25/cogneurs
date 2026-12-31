// capture image par image du tir de fronde ; node shot_sling.js
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:390, height:844 }, deviceScaleFactor:1 }); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1800); await pg.evaluate(() => { ovEl.hidden = true; }); await pg.waitForTimeout(500);
 await pg.evaluate(async () => { speed = 1; const A = makeRival(30), B = makeRival(30); A.w = { fronde:1 }; A.fw = ['fronde']; A.ws = ['fronde']; setFighters(A, B); await new Promise(r => setTimeout(r, 300)); window.__p = play({ k:'melee', a:0, d:1, w:'fronde', hits:[{ r:'hit', dmg:9 }], hp:[A.hp, B.hp - 9], q:2 }); });
 for (let i = 0; i < 9; i++) { await pg.waitForTimeout(110); const d = await pg.evaluate(() => cv.toDataURL('image/png')); require('fs').writeFileSync(`/tmp/sl_${i}.png`, Buffer.from(d.split(',')[1], 'base64')); }
 console.log(errs.slice(0,3)); await br.close(); })();
