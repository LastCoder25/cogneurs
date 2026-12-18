const { chromium } = require('playwright'); const w = +process.argv[2] || 390;
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:w, height:844 }, deviceScaleFactor:1 }); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(2000); await pg.evaluate(() => { ovEl.hidden = true; }); await pg.waitForTimeout(1500);
 for (const k of ['fire', 'toxic', 'bolt', 'meteor']) for (const q of [0, 4]) {
  await pg.evaluate(() => { setFighters(makeRival(20), makeRival(20)); });
  const t = Date.now(); await pg.evaluate(async ({ k, q }) => { speed = 1; await play({ k, a:0, dmg:5, hp:[fs[0].hp, fs[1].hp], q }); }, { k, q });
  console.log(k, q, Date.now() - t, 'ms');
  await pg.evaluate(() => { setFighters(makeRival(20), makeRival(20)); }); }
 // capture mi-animation météore q4
 await pg.evaluate(() => { setFighters(makeRival(20), makeRival(20)); window.__p = play({ k:'meteor', a:0, dmg:5, hp:[fs[0].hp, fs[1].hp], q:4 }); });
 await pg.waitForTimeout(1500); const d = await pg.evaluate(() => cv.toDataURL('image/png')); require('fs').writeFileSync('/tmp/rar_met.png', Buffer.from(d.split(',')[1], 'base64'));
 await pg.evaluate(() => window.__p); console.log(errs); await br.close(); })();
