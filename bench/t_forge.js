// Forge de l'amitié : invariants (jamais de baisse, coût débité) + captures. Aucun réseau.
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(), out = process.argv[2], errs = [];
 for (const W of [326, 390]) { const pg = await br.newPage({ viewport:{ width:W, height:780 } }); pg.on('pageerror', e => errs.push(String(e)));
  await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:__dirname + '/lib.js' });
  const r = await pg.evaluate(() => { Math.random = seeded(hash('fg')); window.__DEVP = 1; const b = __B.player(40, 'hasard'); b.name = 'Brakka'; b.rivals = [makeRival(40, 'humain')]; st.roster.push(b); try { closeOv(); } catch (_) {} busy = false;
   const L = lootBin(b); for (const [q, l] of [[1, 22], [2, 31], [0, 12], [3, 38]]) { const it = gearMake(b, l, q); gearFill(it, b); L.push({ t:'g', it }); }
   st.sh = 400; const res = []; let bad = 0;
   for (const d of L.filter(x => x.t === 'g')) for (const k of ['lv', 'ro:mag', 'rq', 'ro:agi']) { const g0 = Object.assign({}, d.it.g), s0 = st.sh, p = frgDo(b, d.it, k); if (!p) { res.push(k + ':no'); continue; } for (const s in g0) if (d.it.g[s] < g0[s]) bad++; if (s0 - st.sh !== p.cost) bad++; res.push(k + ':' + p.cost); }
   const it = gearMake(b, 25, 2); gearFill(it, b); L.push({ t:'g', it }); st.sh = 60; FGS.i = it.id; frgOpen(b, () => {}); return { res, bad, sh:st.sh }; });
  console.log(W, JSON.stringify(r)); await pg.waitForTimeout(300); await pg.screenshot({ path:out + '/fg_' + W + '.png' }); await pg.evaluate(() => document.querySelector('.fgc.on').scrollIntoView({ block:'center' })); await pg.waitForTimeout(200); await pg.screenshot({ path:out + '/fgon_' + W + '.png' });
  await pg.evaluate(() => { const b = st.roster.at(-1); CHS.cm = 0; lootOpen(b, () => {}); }); await pg.waitForTimeout(200); await pg.evaluate(() => { const x = document.querySelector('.gcs'); x && x.scrollIntoView({ block:'center' }); }); await pg.waitForTimeout(300); await pg.screenshot({ path:out + '/fgch_' + W + '.png' }); await pg.close(); }
 console.log('erreurs', errs.slice(0, 5)); await br.close(); })();
