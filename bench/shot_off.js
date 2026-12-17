const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const W = +process.argv[2]||390; const pg = await br.newPage({ viewport:{ width:W, height:844 } }); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(2000); await pg.evaluate(() => { ovEl.hidden = true; });
 const r = await pg.evaluate(() => { const b = st.roster[0] || (typeof newFighter==='function'? newFighter('humain'):null); if(!b) return 'nob'; if (!st.roster.includes(b)) st.roster.push(b); b.lvl = 12; b.pending = levelChoices(b, st.cards); document.body.insertAdjacentHTML('beforeend','<div id="tt" style="position:relative;z-index:9999;background:#111;padding:6px">'+offersHtml(b)+'</div>'); return 'ok'; });
 console.log(r); await pg.waitForTimeout(600); await pg.locator('#tt').screenshot({ path:'/tmp/off'+W+'.png' }); console.log(await pg.evaluate(()=>[document.querySelectorAll('.ldo').length, document.querySelectorAll('.offer').length])); console.log(errs); await br.close(); })();
