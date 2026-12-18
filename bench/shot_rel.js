// Reliquaire des panoplies : dépôt depuis le coffre, prise par un autre cogneur ; arg = largeur
const { chromium } = require('playwright'); const w = +process.argv[2] || 390;
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:w, height:900 }, deviceScaleFactor:2 }); const er = []; pg.on('pageerror', e => er.push(String(e.stack||e).slice(0,300)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1800); await pg.evaluate(() => { ovEl.hidden = true; });
 await pg.evaluate(() => { const b = newFighter('Brakka', 'm'); b.lvl = 40; const c = newFighter('Zoe', 'f'); c.lvl = 45; st.roster.push(b, c); cur = 0;
  const o = gearMake(b, 40, 5); o.set = 'ber'; o.s = 'feet'; gearFill(o, b); const g = gearMake(b, 40, 4); g.set = 'gla'; g.s = 'arms'; gearFill(g, b);
  b.lt = [{ t:'g', it:o }, { t:'g', it:g }]; lootOpen(b, null, {}); });
 await pg.waitForTimeout(600); await pg.evaluate(() => document.querySelectorAll('.ltc.ltk').forEach(e => e.open = true));
 const n0 = await pg.$$eval('.chrl', e => e.length); await pg.click('.chrl'); await pg.waitForTimeout(400);
 const r1 = await pg.evaluate(() => [st.rel.length, st.roster[0].lt.length]);
 await pg.click('#chrel'); await pg.waitForTimeout(400); await pg.screenshot({ path:'/tmp/rel_' + w + '.png' });
 await pg.evaluate(() => { cur = 1; closeOv(); relOpen(st.roster[1], null); }); await pg.waitForTimeout(300); await pg.click('[data-rl]'); await pg.waitForTimeout(300);
 const r2 = await pg.evaluate(() => [st.rel.length, st.roster[1].lt.length, JSON.parse(JSON.stringify(st)).rel.length]);
 console.log(w, 'boutons', n0, 'après dépôt', r1, 'après prise', r2, er); await br.close(); })();
