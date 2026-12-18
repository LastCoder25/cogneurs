const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:390, height:844 }, deviceScaleFactor:2 }); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(2000); await pg.evaluate(() => { ovEl.hidden = true; }); await pg.waitForTimeout(1500); for (let k = 0; k < 4; k++) { await pg.keyboard.press('Escape'); await pg.waitForTimeout(300); }
 const N = +(process.argv[2] || 6);
 for (let i = 0; i < N; i++) {
  await pg.evaluate(i => { const mk = (b, sd) => { const f = makeRival(20); f.look = genLook ? genLook(sd, false) : f.look; return f; }; let A = makeRival(20), B = makeRival(20); setFighters(A, B); }, i);
  await pg.waitForTimeout(500);
  const d = await pg.evaluate(() => cv.toDataURL('image/png')); require('fs').writeFileSync('/tmp/m' + i + '.png', Buffer.from(d.split(',')[1], 'base64')); }
 console.log(errs); await br.close(); })();
