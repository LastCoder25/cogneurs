const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(), er = []; const pg = await br.newPage({ viewport:{ width:390, height:800 } }); pg.on('pageerror', e => er.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1800); await pg.evaluate(() => { ovEl.hidden = true; });
 const out = await pg.evaluate(() => { const b = newFighter('Brakka', 'm'); b.lvl = 20; st.roster.push(b); cur = 0; const res = [];
  for (const [why, d] of [['lose', 0], ['lose', 1], ['win', 2]]) { delete b.trvSd; const rk = 1; st.trv = { c: { lvl: 20, name: 'Brakka' }, pk: b.id || b.name, d, won: 2, el: 0, rk, lv: 0, sd: 'x', xc: '-', nm: 'Brakka' }; try { trvEnd(why); } catch (e) {} res.push(why + d + ' trvSd=' + (b.trvSd ? 'posé' : 'absent')); st.trv = null; }
  return res; });
 console.log(out, er); await br.close(); })();
