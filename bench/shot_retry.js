const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); for (const W of [326, 390]) { const pg = await br.newPage({ viewport:{ width:W, height:800 } }); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1800); await pg.evaluate(() => { ovEl.hidden = true; });
 await pg.evaluate(() => { const b = st.roster[0] || newFighter('humain'); if (!st.roster.includes(b)) st.roster.push(b); b.name = 'Brakka'; b.lvl = 20; st.friends = [{ p:'Ami', u:'x' }]; save(); showHome('donjons'); ovEl.hidden = false; busy = false; mpSalon(); });
 await pg.waitForTimeout(800); await pg.click('#mpadd'); await pg.waitForTimeout(500); await pg.screenshot({ path: '/tmp/rt' + W + '.png' });
 await pg.click('[data-lvre]'); await pg.waitForTimeout(4200); console.log(W, await pg.evaluate(() => !!document.querySelector('[data-lvre]')), errs); await pg.close(); } await br.close(); })();
