const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:+(process.argv[2]||390), height:844 } }); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(2000); await pg.evaluate(() => { ovEl.hidden = true; }); await pg.waitForTimeout(1500); for (let k = 0; k < 4; k++) { await pg.keyboard.press('Escape'); await pg.waitForTimeout(300); }
 await pg.evaluate(() => { speed = 1; const A = makeRival(20), B = makeRival(20); fight(A, B, simulate(A, B)); });
 for (let i = 0; i < 600; i++) { await pg.waitForTimeout(100); if (await pg.evaluate(() => fs.some(s => s.sq > 0.05 && s.hp === 0))) break; }
 for (let n = 1; n <= 12; n++) { const d = await pg.evaluate(() => cv.toDataURL('image/png')); require('fs').writeFileSync('/tmp/ko' + n + '.png', Buffer.from(d.split(',')[1], 'base64')); await pg.waitForTimeout(170); }
 console.log(errs); await br.close(); })();
