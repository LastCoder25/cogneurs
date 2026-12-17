const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(), errs = []; 
 for (const w of [326, 390]) { const pg = await br.newPage({ viewport:{ width:w, height:800 }, deviceScaleFactor:1 }); pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:'/home/user/cogneurs/bench/lib.js' });
 await pg.evaluate(() => { Math.random = seeded(hash('gd')); const b = __B.player(30, 'hasard'); b.fights = 10; b.rivals = [makeRival(30, 'humain')]; st.roster.push(b); try { closeOv(); } catch (_) {} busy = false; b.dunC = {}; b.sk.filter(k=>SK[k].dun).forEach(k => b.dunC[SK[k].dun] = k); selectSlot(0); try { unlock('donjons'); } catch (_) {} });
 await pg.waitForTimeout(800); await pg.evaluate(() => { try { closeOv(); } catch (_) {} openHome('donjons'); });
 await pg.waitForTimeout(800); await pg.screenshot({ path:`/tmp/gd_home_${w}.png` });
 await pg.evaluate(() => { const b = st.roster[0]; closeOv(); dunChest(b, DUN[0], 5); }); await pg.waitForTimeout(30000); await pg.screenshot({ path:`/tmp/gd_chest_${w}.png` }); await pg.close(); }
 console.log(errs); await br.close(); })();
