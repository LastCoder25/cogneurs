const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:390, height:844 }, deviceScaleFactor:1 }); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(2000); await pg.evaluate(() => { ovEl.hidden = true; }); await pg.waitForTimeout(1500);
 const cases = [['n',''],['x','x_brute'],['b','b_rage'],['b','b_roc'],['b','b_venin'],['b','b_vampire']];
 for (const [t,id] of cases) {
  await pg.evaluate(([t,id]) => { const A = makeRival(20); const B = expFoe0('s'+id, 1, 0, 20, 4, 0, 1); if (t !== 'n') { const T = { sd:'z', c:{ lvl:20 } }; const D = (t==='b'?BOSSD:ELITED)[id]; B.__bs = id; B.__bi = [D.ic,D.n,D.h]; const V = BOSSV[id]; B.__sz = V.sz; B.__au = V.au; B.__hn = V.hn||null; if (V.tint != null && t==='b') B.look = Object.assign({}, B.look, { tint:V.tint }); } setFighters(A, B); }, [t,id]);
  await pg.waitForTimeout(700);
  const d = await pg.evaluate(() => cv.toDataURL('image/png')); require('fs').writeFileSync('/tmp/boss_' + (id||'n') + '.png', Buffer.from(d.split(',')[1], 'base64'));
 }
 console.log(errs); await br.close(); })();
