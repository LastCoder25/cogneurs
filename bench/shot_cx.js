const { chromium } = require('playwright'); const path = require('path');
(async () => { const br = await chromium.launch(); const er = []; const W = +(process.argv[2] || 326); const pg = await br.newPage({ viewport:{ width:W, height:780 }, deviceScaleFactor:2 }); pg.on('pageerror', e => er.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + path.join(__dirname, '..', 'index.html')); await pg.waitForTimeout(1200);
 await pg.evaluate(() => { document.body.innerHTML = '<div style="padding:8px;background:#1d1410">' + cxClassesHtml() + '</div>'; document.body.style.overflow = 'auto'; });
 await pg.click('[data-cxrace="robot"]'); await pg.evaluate(() => { const d = document.querySelectorAll('.cxd'); d[0].open = true; });
 await pg.screenshot({ path:'/tmp/cx.png', fullPage:true });
 const o = await pg.evaluate(() => { const r = {}; for (const k of ['humain','robot','squelette','orc','golem','elem']) { CXRACE = k; const h = cxClassesInner(); r[k] = (h.match(/class="cxd"/g) || []).length + ' classes, ' + (h.match(/cxun/g) || []).length + ' lignes de style'; } return r; });
 console.log(JSON.stringify(o), er); await br.close(); })();
