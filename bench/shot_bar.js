const { chromium } = require('playwright');
(async () => { for (const W of [326, 390]) { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:W, height:780 }, deviceScaleFactor:2 }); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(2000); await pg.evaluate(() => { ovEl.hidden = true; }); await pg.waitForTimeout(1200);
 await pg.evaluate(() => { document.getElementById('gear').click(); }); await pg.waitForTimeout(500);
 await pg.screenshot({ path:'/tmp/bar'+W+'.png' }); console.log(W, errs, await pg.evaluate(() => { const r = document.getElementById('fxb').getBoundingClientRect(); return [r.x|0, r.y|0, r.width|0, r.height|0]; })); await br.close(); } })();
