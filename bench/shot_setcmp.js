// carte de butin / coffre / mannequin avec une panoplie ; arg = largeur
const { chromium } = require('playwright'); const w = +process.argv[2] || 390;
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:w, height:900 }, deviceScaleFactor:2 }); const er = []; pg.on('pageerror', e => er.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1800); await pg.evaluate(() => { ovEl.hidden = true; });
 await pg.evaluate(() => { const b = newFighter('Brakka', 'm'); b.lvl = 40; st.roster.push(b); cur = st.roster.length - 1;
  b.gear = {}; for (const k of ['head', 'chest', 'legs']) { const it = gearMake(b, 40, 5); it.set = 'ber'; it.s = k; it.f = 'bru'; it.l = 40; gearFill(it, b); b.gear[k] = it; }
  const o = gearMake(b, 40, 5); o.set = 'ber'; o.s = 'feet'; gearFill(o, b); const g = gearMake(b, 40, 5); g.set = 'gla'; g.s = 'arms'; gearFill(g, b); const h = gearMake(b, 40, 5); h.set = 'ber'; h.s = 'chest'; gearFill(h, b);
  b.lt = [{ t:'g', it:o }, { t:'g', it:g }, { t:'g', it:h }]; lootOpen(b, null, {}); });
 await pg.waitForTimeout(800); await pg.evaluate(() => { document.querySelectorAll('.ltc.ltk').forEach(e => e.open = true); }); await pg.waitForTimeout(300);
 const ec = await pg.$('.ltc.ltk'); await ec.scrollIntoViewIfNeeded(); await pg.screenshot({ path:'/tmp/sc_chest_' + w + '.png' });
 await pg.evaluate(() => { closeOv(); gearOpen(st.roster[cur], 'chest'); }); await pg.waitForTimeout(500); await pg.screenshot({ path:'/tmp/sc_slot_' + w + '.png' });
 console.log(w, er); await br.close(); })();
