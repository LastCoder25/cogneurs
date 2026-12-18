const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); for (const W of [326, 390]) { const pg = await br.newPage({ viewport:{ width:W, height:900 }, deviceScaleFactor:1 }); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1800); await pg.evaluate(() => { ovEl.hidden = true; });
 await pg.evaluate(() => { const b = st.roster[0] || newFighter('humain'); if (!st.roster.includes(b)) st.roster.push(b); b.lvl = 30; b.name = 'Brakka'; save(); showHome('donjons'); ovEl.hidden = false; });
 await pg.waitForTimeout(1500); await pg.evaluate(() => { const t = document.querySelector('#xmp'); t && t.scrollIntoView({ block: 'center' }); }); await pg.waitForTimeout(300);
 await pg.screenshot({ path: '/tmp/tiles' + W + '.png' }); console.log(W, errs); await pg.close(); } await br.close(); })();
