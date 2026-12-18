const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); for (const W of [326, 390]) { const pg = await br.newPage({ viewport:{ width:W, height:800 } }); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1800); await pg.evaluate(() => { ovEl.hidden = true; });
 await pg.addScriptTag({ path: __dirname + '/lib.js' });
 await pg.evaluate(() => { Math.random = seeded(hash('c2')); const b = __B.player(30, 'hasard'); b.name = 'Brakka'; if (!st.roster.includes(b)) st.roster.push(b); showHome('donjons'); ovEl.hidden = false; busy = false; dunChest(b, DUN[0], 4); });
 await pg.waitForTimeout(1200); await pg.screenshot({ path: '/tmp/ch' + W + '.png', fullPage: false }); await pg.evaluate(() => { const f = document.querySelectorAll('.lvx .offer'); if (f[1]) f[1].scrollIntoView({block:'start'}); }); await pg.waitForTimeout(300); await pg.screenshot({ path: '/tmp/ch' + W + 'c.png' }); console.log(W, errs); await pg.close(); } await br.close(); })();
