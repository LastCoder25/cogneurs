const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:390, height:844 } }); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(2000);
 const o = await pg.evaluate(async () => { const b = newFighter('Xp', 'm'); b.lvl = 24; st.roster.push(b); cur = 0; const r = makeRival(39, 'humain'); EST.clear(); delete r.__p;
   const before = xpGain(b, r, true); const e = estimate(b, r); const after = xpGain(b, r, true); delete r.__p; estimateC(b, r); const viaC = xpGain(b, r, true); return { d: r.lvl - b.lvl, p: e.p, before, after, viaC }; });
 console.log(JSON.stringify(o), errs); await br.close(); })();
