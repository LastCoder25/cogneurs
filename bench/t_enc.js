// Enchantement d'arme aux éclats (Forge de l'amitié) : débit, rangs, changement d'élément, Forge des sorts sans arme + captures. Aucun réseau.
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(), out = process.argv[2], errs = [];
 for (const W of [326, 360, 390]) { const pg = await br.newPage({ viewport:{ width:W, height:800 }, deviceScaleFactor:2 }); pg.on('pageerror', e => errs.push(String(e)));
  await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:__dirname + '/lib.js' });
  const r = await pg.evaluate(() => { Math.random = seeded(hash('en')); window.__DEVP = 1; const b = __B.player(30, 'hasard'); b.name = 'Brakka'; b.rivals = [makeRival(30, 'humain')]; st.roster.push(b); try { closeOv(); } catch (_) {} busy = false;
   if (!b.sk.some(isWpn)) b.sk.push('epee'); const w = b.sk.find(isWpn), log = []; let bad = 0;
   st.sh = 2000; for (const e of [null, 'feu', null, null, null, 'givre']) { const s0 = st.sh, p = encDo(b, w, e); log.push(p ? `${p.e}${p.l}:${p.cost}` : 'no'); if (p && s0 - st.sh !== p.cost) bad++; }
   const im = b.imb[w], fo = fuseOpts(b), wpOpts = fo.can.concat(fo.lock).filter(x => x.t === 'wp').length, und = unimbDo(b, 'imb', w);
   st.sh = 150; FGS.w = w; frgOpen(b, () => {}); return { w, log, bad, im, wpOpts, und, sh:st.sh, cost1:encCost(b, 1) }; });
  console.log(W, JSON.stringify(r)); await pg.waitForTimeout(300); await pg.screenshot({ path:out + '/en_up_' + W + '.png' });
  await pg.evaluate(() => { const b = st.roster.at(-1), w = b.sk.find(isWpn); delete b.imb[w]; st.sh = 150; FGS.w = w; frgOpen(b, () => {}); }); await pg.waitForTimeout(300); await pg.screenshot({ path:out + '/en_new_' + W + '.png' });
  await pg.click('[data-en="eclair"]'); await pg.waitForTimeout(300); const a = await pg.evaluate(() => { const b = st.roster.at(-1); return [b.sh, JSON.stringify(b.imb)]; }); console.log('clic', a); await pg.screenshot({ path:out + '/en_done_' + W + '.png' });
  await pg.close(); }
 console.log('erreurs', errs.slice(0, 5)); await br.close(); })();
