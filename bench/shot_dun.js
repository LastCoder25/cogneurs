const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const W = +process.argv[2]||326; const pg = await br.newPage({ viewport:{ width:W, height:844 } }); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(2000); await pg.evaluate(() => { ovEl.hidden = true; });
 await pg.evaluate(() => { const b = st.roster[0] || newFighter('humain'); if (!st.roster.includes(b)) st.roster.push(b); b.lvl = 12; b.name='Brakka'; save(); showHome('donjons'); ovEl.hidden = false; });
 await pg.waitForTimeout(1500); await pg.evaluate(() => { document.querySelectorAll('.dunbox').forEach((d,i)=>{ if(i===0) d.open = true; }); });
 await pg.waitForTimeout(500); await pg.evaluate(()=>{const d=document.querySelector('.dunbox[open]'); if(d) d.scrollIntoView();}); await pg.waitForTimeout(300); await pg.screenshot({ path:'/tmp/dun'+W+'.png' });
 const n = await pg.evaluate(() => [document.querySelectorAll('.dl[data-dun]').length, document.querySelectorAll('.dl[data-dsel]').length, document.querySelectorAll('.dunf .tch').length]); console.log(n);
 await pg.evaluate(() => document.querySelector('.dl[data-dun]').click()); await pg.waitForTimeout(3000); console.log(await pg.evaluate(() => [busy, !!document.querySelector('canvas'), (typeof tourOn!=='undefined')&&tourOn])); console.log(errs); await br.close(); })();
