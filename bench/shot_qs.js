const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); for (const W of [326, 390]) { const pg = await br.newPage({ viewport:{ width:W, height:400 } }); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1800); await pg.evaluate(() => { ovEl.hidden = true; });
 await pg.evaluate(() => { st.qs = { n:130, last: today(), best:130, ti:'Fidèle' }; const d = document.createElement('div'); d.id = 'tq'; d.style.cssText = 'position:fixed;inset:20px 0 auto 0;z-index:9999;background:#2a1b10;padding:12px'; d.innerHTML = '<div class="box qbox2">' + qsHtml() + '</div>'; document.body.appendChild(d); });
 await pg.waitForTimeout(500); await pg.screenshot({ path: '/tmp/qs' + W + '.png' }); console.log(W, errs); await pg.close(); } await br.close(); })();
