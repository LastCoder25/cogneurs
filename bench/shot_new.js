const { chromium } = require('playwright'); const w = +process.argv[2] || 326;
(async () => { const br = await chromium.launch(), er = []; const pg = await br.newPage({ viewport:{ width:w, height:800 } }); pg.on('pageerror', e => er.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1800); await pg.evaluate(() => { ovEl.hidden = true; });
 const r = await pg.evaluate(() => { const b = newFighter('Brakka', 'm'); b.lvl = 12; st.roster.push(b); cur = 0; b.rivals = rivalsFor(b); b.rvv = RIV_VER; st.tuto = 'done'; st.seen = {}; st.ren = 99999; window.domCan = () => false; window.dunReN = () => 0; window.dunInfo = () => ({ why:'x' }); save(); refresh(); return [unl('domaine'), unl('donjons'), (document.querySelector('#bnav')||{}).innerText]; });
 await pg.waitForTimeout(800); await pg.screenshot({ path:'/tmp/new_' + w + '.png', clip:{ x:0, y:700, width:w, height:100 } });
 console.log(r, 'erreurs', er); await br.close(); })();
