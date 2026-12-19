const { chromium } = require('playwright'); const w = +process.argv[2] || 390;
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:w, height:844 }, deviceScaleFactor:1 }); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(2000); await pg.evaluate(() => { ovEl.hidden = true; }); await pg.waitForTimeout(1500);
 await pg.evaluate(() => { setFighters(makeRival(20), makeRival(20)); });
 await pg.evaluate(() => { window.__p = play({ k:'bolt', a:0, fn:'Chaîne d’éclairs', why:'conduction', dmg:5, hp:[fs[0].hp, fs[1].hp], q:2 }); });
 await pg.waitForTimeout(330); const d = await pg.evaluate(() => cv.toDataURL('image/png')); require('fs').writeFileSync('/tmp/why_' + w + '.png', Buffer.from(d.split(',')[1], 'base64'));
 await pg.evaluate(() => window.__p); console.log(errs); await br.close(); })();
