const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const W = +process.argv[2]||390; const pg = await br.newPage({ viewport:{ width:W, height:700 } }); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(2000); await pg.evaluate(() => { ovEl.hidden = true; }); await pg.waitForTimeout(500);
 await pg.screenshot({ path:'/tmp/cr'+W+'a.png' }); await pg.evaluate(()=>document.querySelector('#lkcust').click()); await pg.waitForTimeout(600); await pg.screenshot({ path:'/tmp/cr'+W+'b.png' }); console.log(errs); await br.close(); })();
