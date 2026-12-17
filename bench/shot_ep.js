const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const W = +process.argv[2]||326; const pg = await br.newPage({ viewport:{ width:W, height:844 } }); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(2000); await pg.evaluate(() => { ovEl.hidden = true; });
 await pg.evaluate(() => { const b = st.roster[0] || newFighter('humain'); if (!st.roster.includes(b)) st.roster.push(b); b.lvl = 12; b.pending = [{ t:'sk', id:'epines' }, { t:'sk', id:'hargne' }, { t:'sk', id:'pierre' }]; document.body.insertAdjacentHTML('beforeend','<div id="tt" style="position:relative;z-index:9999;background:#111;padding:6px">'+offersHtml(b)+'</div>'); });
 await pg.waitForTimeout(1500); await pg.locator('#tt').screenshot({ path:'/tmp/ep'+W+'.png' }); console.log(errs); await br.close(); })();
