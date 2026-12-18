const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const errs=[]; for (const W of [326, 390]) { const pg = await br.newPage({ viewport:{width:W,height:780} }); pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1200);
 await pg.evaluate(() => { const b = newFighter('T', 'm', undefined, 'humain'); st.roster.push(b); prep(b); st.pseudoAsked = true; selectSlot(0); });
 await pg.waitForTimeout(800);
 await pg.evaluate(() => { document.querySelectorAll('.modal,.ovl,[role=dialog]').forEach(e => e.remove()); speed = 1; const A = makeRival(12, 'humain'), B = makeRival(12, 'humain'); fight(A, B, simulate(A, B)); });
 await pg.waitForTimeout(3000); await pg.screenshot({ path:'/tmp/ds' + W + '.png' }); await pg.close(); }
 console.log(errs); await br.close(); })();
