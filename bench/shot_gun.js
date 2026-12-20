const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:390, height:844 }, deviceScaleFactor:2 }); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(2000); await pg.evaluate(() => { ovEl.hidden = true; });
 for (const w of ['r_fusil', 'r_aiguille']) {
  await pg.evaluate(w => { window.__RACE = 'robot'; const A = newFighter('Robo', 'm', undefined, 'robot'); A.sk = A.sk.filter(s => !isWpn(s)); A.sk.push(w); const B = makeRival(20); A.sk = A.sk.filter(s => !ACT.includes(s)); window.__kit = JSON.stringify(handKit(A)); setFighters(A, B); }, w); console.log(w, await pg.evaluate(() => window.__kit));
  await pg.waitForTimeout(900);
  let d = await pg.evaluate(() => cv.toDataURL('image/png')); require('fs').writeFileSync('/tmp/gun_' + w + '_rest.png', Buffer.from(d.split(',')[1], 'base64'));
  await pg.evaluate(w => { speed = 1; window.__pp = play({ k:'melee', a:0, w, hits:[{ r:'hit', dmg:5, ex:5 }], thr:true, hp:[fs[0].hp, fs[1].hp] }); }, w);
  await pg.waitForTimeout(220);
  d = await pg.evaluate(() => cv.toDataURL('image/png')); require('fs').writeFileSync('/tmp/gun_' + w + '_aim.png', Buffer.from(d.split(',')[1], 'base64'));
  await pg.evaluate(async () => { await window.__pp; });
 }
 console.log(errs); await br.close(); })();
