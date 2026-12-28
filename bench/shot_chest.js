const { chromium } = require('playwright'); const w = +process.argv[2] || 326;
(async () => { const br = await chromium.launch(), er = []; const pg = await br.newPage({ viewport:{ width:w, height:800 } }); pg.on('pageerror', e => er.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1800); await pg.evaluate(() => { ovEl.hidden = true; });
 await pg.evaluate(() => { const b = newFighter('Brakka', 'm'); b.lvl = 40; b.sh = 900; st.roster.push(b); cur = 0; b.lt = []; st.arw = 1; st.arwN = 12; st.arwS = 96; for (let i = 0; i < 3; i++) { const o = gearMake(b, 40, 3); gearFill(o, b); b.lt.push({ t:'g', it:o }); } lootOpen(b, null, {}); });
 await pg.evaluate(() => { document.querySelector('.chax').open = true; document.querySelector('#charw').scrollIntoView(); }); await pg.waitForTimeout(700); await pg.screenshot({ path:'/tmp/chest_' + w + '.png' }); console.log('erreurs', er); await br.close(); })();
