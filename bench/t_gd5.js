const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(), errs = [];
 for (const w of [326, 390]) { const pg = await br.newPage({ viewport:{ width:w, height:800 } }); pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:'/home/user/cogneurs/bench/lib.js' });
 const r = await pg.evaluate(() => { Math.random = seeded(hash('gd4')); const b = __B.player(40, 'hasard'); b.fights = 10; b.rivals = [makeRival(40, 'humain')]; st.roster.push(b); try { closeOv(); } catch (_) {} busy = false; selectSlot(0);
  const w = b.sk.find(k => isWpn(k)), a = b.sk.find(k => isPet(k)); apply(b, { t:'boost', id:w, q:2, from:null }); if (a) apply(b, { t:'boost', id:a, q:4, from:null });
  const h = weaponSource(b, w, null, null); return [typeof h, a, w]; });
 await pg.waitForTimeout(500); await pg.evaluate(() => { const b = st.roster[0], w = b.sk.find(k => isWpn(k)); weaponSource(b, w, null, null); });
 await pg.waitForTimeout(600); await pg.evaluate(() => document.querySelector('.wtr.root').scrollIntoView({ block:'center' })); await pg.waitForTimeout(300); await pg.screenshot({ path:`/tmp/gd_tree_${w}.png` }); console.log(r); await pg.close(); }
 console.log(errs); await br.close(); })();
