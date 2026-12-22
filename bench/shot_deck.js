const { chromium } = require('playwright'); const path = require('path');
(async () => { const br = await chromium.launch(); const er = [];
 for (const w of [326, 390]) { const pg = await br.newPage({ viewport:{ width:w, height:800 }, deviceScaleFactor:2 }); pg.on('pageerror', e => er.push(String(e)));
  await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await pg.goto('file://' + path.join(__dirname, '..', 'index.html')); await pg.waitForTimeout(1200); await pg.addScriptTag({ path: path.join(__dirname, 'lib.js') });
  await pg.evaluate(() => { ovEl.hidden = true; const c = expBlank('Zed', {}, 30); xcApply(c, 'mage:pyro:5:1'); for (const id of ['feu','givre','poison','pyro','pierre','acro','chien']) if (SK[id] && !c.sk.includes(id)) c.sk.push(id); c.xs = ['soin']; const T = { c, hp:99, ec:0, rel:[], lv:1, d:0, ev:null, rk:1, map:[], r:0, col:0, path:[] }; st.trv = T; const o = trvOffs ? trvOffs(T) : []; trvPickCard('Choisis une carte', 'test', () => {}, false, o); });
  await pg.waitForTimeout(700); await pg.screenshot({ path:'/tmp/deck_' + w + '.png' });
  await pg.evaluate(() => { const d = document.querySelector('.dkr'); if (d) d.open = true; }); await pg.waitForTimeout(300); await pg.screenshot({ path:'/tmp/deck_o_' + w + '.png' }); await pg.close(); }
 console.log(er); await br.close(); })();
