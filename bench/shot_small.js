const { chromium } = require('playwright'); const w = +process.argv[2] || 390;
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:w, height:900 }, deviceScaleFactor:1 }); const er = []; pg.on('pageerror', e => er.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1800); await pg.evaluate(() => { ovEl.hidden = true; });
 await pg.evaluate(() => { const b = newFighter('Brakka', 'm'); b.lvl = 14; st.roster.push(b); cur = st.roster.length - 1; b.gear = {};
  for (const k of ['head', 'chest', 'neck']) { const it = gearMake(b, 12, 5); it.set = 'vei'; it.s = k; it.l = 12; gearFill(it, b); b.gear[k] = it; }
  const o = gearMake(b, 12, 5); o.set = 'vei'; o.s = 'legs'; o.l = 12; gearFill(o, b); b.lt = [{ t:'g', it:o }]; openLootScreen(b, [{ b, d:{ t:'g', it:o }, how:'chest' }], () => {}); });
 await pg.waitForTimeout(800); await pg.screenshot({ path:'/tmp/sm_loot_' + w + '.png' });
 await pg.evaluate(() => { closeOv(); window.__skipfiche = 1; }); await pg.waitForTimeout(800); 
 console.log(w, er); await br.close(); })();
