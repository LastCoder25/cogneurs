// salon Multijoueur : tuile Donjons, salon vide, avec Boulon ; arg = largeur
const { chromium } = require('playwright'); const w = +process.argv[2] || 390;
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:w, height:900 }, deviceScaleFactor:2 }); const er = []; pg.on('pageerror', e => er.push(String(e.stack||e).slice(0,250)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1800); await pg.evaluate(() => { ovEl.hidden = true; });
 await pg.evaluate(() => { const b = newFighter('Brakka', 'm'); b.lvl = 20; st.roster.push(b); cur = 0; st.friends = ['Zoe', 'Max']; save(); showHome('donjons'); ovEl.hidden = false; });
 await pg.waitForTimeout(1500); const has = await pg.$('#xmp'); console.log('tuile', !!has);
 if (has) { await has.scrollIntoViewIfNeeded(); await pg.screenshot({ path:'/tmp/mp_tile_' + w + '.png' }); await pg.evaluate(() => { busy = false; }); await has.click(); await pg.waitForTimeout(500); await pg.screenshot({ path:'/tmp/mp_a_' + w + '.png' });
  await pg.click('#mpbot'); await pg.waitForTimeout(400); await pg.screenshot({ path:'/tmp/mp_b_' + w + '.png' });
  await pg.click('#mpun'); await pg.waitForTimeout(300); await pg.screenshot({ path:'/tmp/mp_c_' + w + '.png' }); }
 console.log(w, er); await br.close(); })();
