const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(), errs = [];
 const pg = await br.newPage({ viewport:{ width:326, height:800 } }); pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:'/home/user/cogneurs/bench/lib.js' });
 await pg.evaluate(() => { Math.random = seeded(hash('gd4')); const b = __B.player(40, 'hasard'); b.fights = 10; b.rivals = [makeRival(40, 'humain')]; st.roster.push(b); try { closeOv(); } catch (_) {} busy = false; selectSlot(0);
  const w = b.sk.find(k => isWpn(k)), p = b.sk.find(k => dbKind(b, k) === 'passif'), a = b.sk.find(k => isPet(k)); apply(b, { t:'boost', id:p, q:1, from:null });
  dunChestUi(b, DUN[0], 5, [{ t:'boost', id:w, q:0, from:null }, { t:'boost', id:p, q:2, from:1 }, { t:'boost', id:a, q:3, from:null }], []); });
 await pg.waitForTimeout(30000); await pg.screenshot({ path:'/tmp/gd_boost.png' }); console.log(errs); await br.close(); })();
