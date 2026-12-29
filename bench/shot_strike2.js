const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:390, height:844 }, deviceScaleFactor:1 }); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1800); await pg.evaluate(() => { ovEl.hidden = true; }); await pg.waitForTimeout(500);
 for (const W of ['lance','epee','marteau']) {
  const info = await pg.evaluate(async W => { const A = makeRival(30), B = makeRival(30); A.w = { [W]: 1 }; A.fw = [W]; A.ws = [W]; setFighters(A, B); const evs = simulate(A, B); const e = evs.find(x => x.k === 'melee'); if (!e) return 'noevt'; e.w = W; window.__p = play(e); return e.w; }, W);
  for (let i = 0; i < 6; i++) { await pg.waitForTimeout(110); const d = await pg.evaluate(() => cv.toDataURL('image/png')); require('fs').writeFileSync(`/tmp/st_${W}_${i}.png`, Buffer.from(d.split(',')[1], 'base64')); }
  console.log(W, info); await pg.waitForTimeout(900);
 }
 console.log(errs.slice(0,3)); await br.close(); })();
