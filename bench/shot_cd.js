const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:390, height:844 } }); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(2000); await pg.evaluate(() => { ovEl.hidden = true; }); await pg.waitForTimeout(1500); for (let k = 0; k < 4; k++) { await pg.keyboard.press('Escape'); await pg.waitForTimeout(300); } await pg.screenshot({ path:'/tmp/pre.png' });
 const ok = await pg.evaluate(() => { let A, B, evs; for (let t = 0; t < 200; t++) { A = makeRival(30); A.mag = 90; B = makeRival(30); B.hp *= 3; evs = simulate(A, B); if (evs.filter(e => e.cd && e.cd[0].length).length > 3 && evs.length > 12) break; }
   window.__evs = evs; fight(A, B, evs); return evs.filter(e => e.cd).length; });
 console.log('cd events', ok);
 for (let i = 0; i < 60; i++) { await pg.waitForTimeout(500); const c = await pg.evaluate(() => fs[0] && fs[0].cd ? JSON.stringify(fs[0].cd) : ''); if (c) { console.log('cd', c); await pg.waitForTimeout(150); const d = await pg.evaluate(() => cv.toDataURL('image/png')); require('fs').writeFileSync('/tmp/cd.png', Buffer.from(d.split(',')[1], 'base64')); break; } }
 console.log(errs); await br.close(); })();
