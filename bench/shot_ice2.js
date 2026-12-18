const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:390, height:844 }, deviceScaleFactor:1 }); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(2000); await pg.evaluate(() => { ovEl.hidden = true; }); await pg.waitForTimeout(1500);
 for (const q of [0, 2, 4]) {
  await pg.evaluate(() => { const A = makeRival(20), B = makeRival(20); setFighters(A, B); });
  await pg.evaluate(async q => { speed = 1; const A = fs[0]; await play({ k:'ice', a:0, dmg:5, freeze:true, fz:true, hp:[fs[0].hp, fs[1].hp], q }); }, q);
  await pg.waitForTimeout(500);
  const d = await pg.evaluate(() => cv.toDataURL('image/png')); require('fs').writeFileSync('/tmp/iceq' + q + '.png', Buffer.from(d.split(',')[1], 'base64'));
 }
 console.log(errs); await br.close(); })();
