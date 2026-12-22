const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:+(process.env.W||390), height:844 }, deviceScaleFactor:1 }); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(2000); await pg.evaluate(() => { ovEl.hidden = true; }); await pg.waitForTimeout(1500);
 await pg.evaluate(() => { const A = makeRival(30), B = makeRival(30); setFighters(A, B); window.__go = () => { const D = fs[1], S = fs[0]; impact(D, 1, 87, true); healFx(S, 24); text(D.x, chest(D) - 100, '🔥 En feu · 💫 Étourdi', '#ff9a3c', 18, 1100); text(S.x, chest(S) - 70, '💨 Esquive', '#9fe3ff', 22); }; });
 await pg.waitForTimeout(500); await pg.evaluate(() => window.__go()); await pg.waitForTimeout(260);
 const d = await pg.evaluate(() => cv.toDataURL('image/png')); require('fs').writeFileSync('/tmp/txt1.png', Buffer.from(d.split(',')[1], 'base64'));
 console.log(errs); await br.close(); })();
