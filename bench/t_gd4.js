const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(), errs = [];
 const pg = await br.newPage({ viewport:{ width:360, height:800 } }); pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:'/home/user/cogneurs/bench/lib.js' });
 console.log(JSON.stringify(await pg.evaluate(() => { Math.random = seeded(hash('gd4')); const b = __B.player(40, 'hasard'); b.fights = 10; b.rivals = [makeRival(40, 'humain')]; st.roster.push(b); try { closeOv(); } catch (_) {} busy = false;
  const el = dbEligible(b), o = {}; o.el = el.map(id => [id, dbKind(b, id)]); const w = el.find(id => dbKind(b, id) === 'arme'), p = el.find(id => dbKind(b, id) === 'passif'), a = el.find(id => dbKind(b, id) === 'animal');
  for (const id of [w, p, a].filter(Boolean)) { const k = dbKind(b, id); const f0 = k === 'arme' ? wDmg(b, id) : k === 'animal' ? petStats(b, id, 1).dmg : upv(b, SK[id].alias || id); apply(b, { t:'boost', id, q:4, from:null }); const f1 = k === 'arme' ? wDmg(b, id) : k === 'animal' ? petStats(b, id, 1).dmg : upv(b, SK[id].alias || id); o[id] = [k, f0, f1]; }
  o.info = cardInfo({ t:'boost', id:w || p, q:2, from:1 }); o.dboost = b.dboost; return o; })), errs);
 await br.close(); })();
