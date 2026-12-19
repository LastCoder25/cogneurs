const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(), errs = []; const W = +process.env.W || 326; const pg = await br.newPage({ viewport:{width:W,height:780}, deviceScaleFactor:2 }); pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500);
 await pg.evaluate(() => { document.body.innerHTML = '<div id="x" class="box" style="padding:8px">' + costumeShopHtml(99999, {}) + '</div>'; const d = document.querySelector('.csr'); d.open = true; csPaint(document.getElementById('x')); document.querySelector('[data-csp="f_justiciere"]').scrollIntoView({ block:'center' }); });
 await pg.waitForTimeout(1500); await pg.screenshot({ path:'/tmp/csf_' + W + '.png' }); console.log(errs.slice(0, 3)); await br.close(); })();
