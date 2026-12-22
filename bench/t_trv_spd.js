// La Traversée : parcours complet dans le navigateur (départ, carte, combats, coffre, rencontre, échoppe, bivouac, gardiens, fin), captures de chaque écran. Aucun réseau.
const { chromium } = require('playwright');
const RKT = +(process.env.RK || 3);
(async () => { const br = await chromium.launch(), out = process.argv[2], Ws = (process.argv[3] || '326,360,390').split(',').map(Number), errs = [];
 for (const W of Ws) { const pg = await br.newPage({ viewport:{ width:W, height:780 } }); pg.on('pageerror', e => errs.push(W + ' ' + String(e)));
  await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:__dirname + '/lib.js' }); await pg.addScriptTag({ path:'/tmp/spdhook.js' });
  await pg.evaluate(() => { Math.random = seeded(hash('trv')); for (const [L, n] of [[24, 'Brakka'], [18, 'Ysolde']]) { const b = __B.player(L, 'hasard'); b.name = n; b.fights = 10; b.rivals = [makeRival(L, 'humain')]; st.roster.push(b); } try { closeOv(); } catch (_) {} busy = false; cur = 0; refresh(); baseSpeed = 40; apSkipAll = true; TRV.gate = false; });
  await pg.waitForTimeout(600); await pg.evaluate(() => { DUNOPEN.add('trv'); openHome('donjons'); }); await pg.waitForTimeout(300); await pg.evaluate(() => document.querySelector('[data-dk="trv"]').scrollIntoView({ block:'center' })); await pg.screenshot({ path:`${out}/trv_box_${W}.png` });
  await pg.evaluate(RKT => { st.trvRk = Math.max(4, RKT); st.trvRw = RKT - 1; st.trvSel = RKT; }, RKT); /* rangs : RKT ouvert (défaut : 4 ouverts, 3 terminés ; on joue le rang 3) ; RK=7 : rangs 6+ (prime de gardien) */
  await pg.click('#trvgo'); await pg.waitForTimeout(300); await pg.screenshot({ path:`${out}/trv_pick_${W}.png` });
  await pg.click('.trkbox > summary'); await pg.waitForTimeout(150); await pg.click('[data-trks="7"]'); await pg.waitForTimeout(150); await pg.click('[data-trks="' + RKT + '"]'); await pg.waitForTimeout(200); await pg.click('[data-trks="9"]'); await pg.waitForTimeout(150);
  await pg.evaluate(() => document.querySelector('.trkbox').scrollIntoView({ block:'start' })); await pg.waitForTimeout(150); await pg.screenshot({ path:`${out}/trv_rank_${W}.png` });
  await pg.click('#dsgo'); await pg.waitForTimeout(300); await pg.screenshot({ path:`${out}/trv_cls_${W}.png` }); /* classe : Libre à 326 px, Tank ailleurs (process.env.XC pour forcer) */
  const XC = process.env.XC || (W === 326 ? '-' : 'tank'); await pg.click(`[data-xk="${XC}"]`); await pg.waitForTimeout(200); await pg.screenshot({ path:`${out}/trv_cls2_${W}.png` }); await pg.click('#xcgo'); await pg.waitForTimeout(300);
  console.log(W, 'SPD', JSON.stringify(await pg.evaluate(() => window.__sl))); console.log(W, 'classe', await pg.evaluate(() => st.trv && st.trv.xc)); console.log(W, 'rang joué', await pg.evaluate(() => st.trv && st.trv.rk + ' vies ' + st.trv.lv));
  const seen = new Set(), shot = async k => { if (seen.has(k)) return; seen.add(k); await pg.waitForTimeout(150); await pg.screenshot({ path:`${out}/trv_${k}_${W}.png` }); };
  for (let t = 0; t < 5000; t++) { await pg.waitForTimeout(200);
   const s = await pg.evaluate(() => { const q = x => !!document.querySelector(x), T = st.trv; return { end:!T && q('#trvok'), map:q('.trvmap'), card:q('[data-tro]'), rel:q('[data-trp]'), boon:q('[data-trbn]'), ev:q('[data-tre]'), shop:q('.trvbuy') || (q('#trvok') && /Échoppe/.test(document.querySelector('#ovt') ? document.querySelector('#ovt').textContent : '')), camp:q('#trvrest'), ok:q('#trvok'), d:T ? T.d : -1, busy, ttl:(document.querySelector('#ovt') || {}).textContent || '' }; });
   if (process.env.DBG && t % 25 === 0) console.log(t, JSON.stringify(s));
   if (s.end) { await shot('end'); break; }
   if (s.busy) { if (!seen.has('spdp') && seen.add('spdp')) { await pg.waitForTimeout(2500); console.log(W, 'SPD', JSON.stringify(await pg.evaluate(() => window.__sl))); } if (!seen.has('fight')) { await pg.waitForTimeout(1800); await shot('fight'); } continue; }
   if (s.map) { if (!seen.has('map0')) { await pg.click('.trvh [data-trk]'); await pg.waitForTimeout(150); await shot('rkTip'); await pg.click('.trvh [data-trk]'); } await shot('map' + s.d); await pg.evaluate(() => { const av = [...document.querySelectorAll('[data-trn]')]; const pref = ['e', 's', 'c', 't', 'x', 'f']; let bt = null; for (const p of pref) { bt = av.find(b => b.dataset.trn === 'b' || (st.trv.map[+b.dataset.trn.split(':')[0]] || [])[+b.dataset.trn.split(':')[1]] && st.trv.map[+b.dataset.trn.split(':')[0]][+b.dataset.trn.split(':')[1]].t === p && !window['__v' + p]); if (bt) { if (bt.dataset.trn !== 'b') window['__v' + p] = 1; break; } } (bt || av[0]).click(); }); continue; }
   if (s.boon) { await shot('boon'); await pg.click('[data-trbn]'); continue; }
   if (s.rel) { await shot('relic'); await pg.click('[data-trp]'); continue; }
   if (s.card) { await shot(/arme|main/.test(s.ttl) ? 'wpn' + (/main/.test(s.ttl) ? 2 : 1) : /Départ/.test(s.ttl) ? 'start' : 'card'); await pg.click('[data-tro]'); continue; }
   if (s.ev) { await shot('event'); await pg.click('[data-tre]'); continue; }
   if (s.camp) { await shot('camp'); await pg.click('#trvrest'); continue; }
   if (s.shop && await pg.$('.trvbuy')) { await shot('shop'); await pg.click('#trvok'); continue; }
   if (s.ok) { await shot('ok_' + s.ttl.replace(/[^a-zA-Zé]/g, '').slice(0, 12)); await pg.click('#trvok'); continue; } }
  console.log(W, JSON.stringify(await pg.evaluate(() => ({ h:st.trvH && st.trvH[0], rk:[st.trvRk, st.trvRw], ach:Object.keys(st.ach).filter(k => /^trk/.test(k)), r:st.roster.map(b => [b.name, b.fights, b.sh || 0]), atk:st.roster.map(b => b.atk), trv:!!st.trv }))));
  await pg.close(); }
 console.log('erreurs', errs.slice(0, 6)); await br.close(); })();
