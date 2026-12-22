const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:390, height:844 }, deviceScaleFactor:2 }); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(2000); await pg.evaluate(() => { ovEl.hidden = true; }); await pg.waitForTimeout(1000);
 await pg.evaluate(() => { const A = makeRival(30), B = makeRival(30); setFighters(A, B); const evs = simulate(A, B); const e = evs.find(x => x.k === 'melee' || x.k === 'bolt' || x.k === 'bomb'); window.__p = play(e); });
 await pg.waitForTimeout(300);
 const d = await pg.evaluate(() => cv.toDataURL('image/png')); require('fs').writeFileSync('/tmp/tgt1.png', Buffer.from(d.split(',')[1], 'base64'));
 console.log(errs); await br.close(); })();
