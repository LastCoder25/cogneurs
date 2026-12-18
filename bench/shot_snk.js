const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); for (const W of [326, 390]) { const pg = await br.newPage({ viewport:{ width:W, height:800 } }); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1800); await pg.evaluate(() => { ovEl.hidden = true; });
 await pg.evaluate(() => { const b = st.roster[0] || newFighter('humain'); if (!st.roster.includes(b)) st.roster.push(b); b.name = 'Brakka'; save(); showHome('ecurie'); ovEl.hidden = false; lootHintSnack(b); });
 await pg.waitForTimeout(600); await pg.screenshot({ path: '/tmp/snk' + W + '.png' });
 await pg.click('[data-lh=on]'); console.log(W, await pg.evaluate(() => [st.roster[0].lauto, !!document.getElementById('lhsnk')]), errs); await pg.close(); } await br.close(); })();
