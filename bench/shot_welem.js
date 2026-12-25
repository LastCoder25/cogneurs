const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:390, height:844 }, deviceScaleFactor:2 }); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(2000); await pg.evaluate(() => { ovEl.hidden = true; });
 for (const [w, e] of [['epee','feu'], ['espadon','givre'], ['lance','eclair']]) {
  await pg.evaluate(([w, e]) => { const A = newFighter('Test', 'f'); A.sk = A.sk.filter(s => !isWpn(s)); A.sk.push(w); A.imb = { [w]: { e, l: 3, sl: 1, x: 1 } }; setFighters(A, makeRival(20)); }, [w, e]);
  await pg.waitForTimeout(1200);
  const d = await pg.evaluate(() => cv.toDataURL('image/png')); require('fs').writeFileSync('/tmp/welem_' + w + '.png', Buffer.from(d.split(',')[1], 'base64')); }
 console.log(errs); await br.close(); })();
