const { chromium } = require('playwright'); const w = +process.argv[2] || 326;
(async () => { const br = await chromium.launch(), er = []; const pg = await br.newPage({ viewport:{ width:w, height:800 } }); pg.on('pageerror', e => er.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1800); await pg.evaluate(() => { ovEl.hidden = true; });
 await pg.evaluate(() => { const b = newFighter('Brakka', 'm'); b.lvl = 12; b.xp = 20; st.roster.push(b); cur = 0; b.fights = 0; b.rivals = rivalsFor(b); b.rvv = RIV_VER; st.tuto = 'done'; save(); foesOpen = true; renderSide(); });
 await pg.waitForTimeout(900); await pg.waitForTimeout(1500); await pg.screenshot({ path:'/tmp/eta_' + w + '.png' });
 console.log('erreurs', er, await pg.evaluate(() => (document.querySelector('.mpe') || {}).textContent)); await br.close(); })();
