const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:390, height:800 } }); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1800); await pg.evaluate(() => { ovEl.hidden = true; });
 console.log(await pg.evaluate(() => { for (let i = 0; i < 2; i++) { const b = newFighter('humain'); b.name = 'T' + i; st.roster.push(b); } st.test = 0; busy = false; save(); showHome('ecurie'); ovEl.hidden = false; cur = 0; refresh(); const bt = () => document.querySelector('#delfig'); const o = [!!bt(), bt() && bt().disabled]; st.delDay = today(); refresh(); o.push(bt() && bt().disabled); return JSON.stringify(o); }), errs); await br.close(); })();
