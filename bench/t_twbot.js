// Traversée à deux avec l'ami de test (compagnon simulé, sans réseau) : parcours complet depuis l'écran Donjons, captures.
const { chromium } = require('playwright');
(async () => { const out = process.argv[2], Ws = (process.argv[3] || '326,390').split(',').map(Number), br = await chromium.launch(), errs = [];
 for (const W of Ws) { const pg = await br.newPage({ viewport:{ width:W, height:780 } }); pg.on('pageerror', e => errs.push(W + ' ' + e));
  await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await pg.goto('file://' + (process.env.REPO || '/home/user/cogneurs') + '/index.html'); await pg.waitForTimeout(1300); await pg.addScriptTag({ path:(process.env.REPO || '/home/user/cogneurs') + '/bench/lib.js' });
  await pg.evaluate(RACE_ => { Math.random = seeded(hash('twb')); window.__RACE = RACE_; const b = __B.player(30, 'hasard'); b.name = 'Brakka'; b.rivals = [makeRival(30, 'humain')]; st.roster.push(b); try { closeOv(); } catch (_) {} busy = false; refresh(); baseSpeed = 40; apSkipAll = true; st.trvRk = 3; st.trvSel = 3; DUNOPEN.add('trv'); openHome('donjons'); }, process.env.RACE || 'humain'); /* rang 3 ouvert et choisi */
  if (process.env.RK) await pg.evaluate(r => { st.trvRk = st.trvSel = r; }, +process.env.RK); /* RK=7 : rang 7 (prime de gardien) */
  await pg.waitForTimeout(400); await pg.evaluate(() => document.querySelector('[data-dk="trv"]').scrollIntoView({ block:'center' })); await pg.screenshot({ path:`${out}/twb_box_${W}.png` });
  await pg.click('#trvgo'); await pg.waitForTimeout(300); await pg.click('#dsadd'); await pg.waitForTimeout(200); await pg.click('#dsbot'); await pg.waitForTimeout(400);
  if (await pg.$('#xcgo')) { await pg.screenshot({ path:`${out}/twb_cls_${W}.png` }); const XC = process.env.XC || (W === 326 ? '-' : 'heal'); await pg.click(`[data-xk="${XC}"]`); await pg.waitForTimeout(150); await pg.click('#xcgo'); } /* classe ou 🎲 Libre avant l'invitation */
  await pg.waitForTimeout(2600);
  const seen = new Set(), shot = async k => { if (seen.has(k)) return; seen.add(k); await pg.waitForTimeout(200); await pg.screenshot({ path:`${out}/twb_${k}_${W}.png` }); };
  for (let t = 0; t < 4000; t++) { await pg.waitForTimeout(150);
   const s = await pg.evaluate(() => { const q = x => !!document.querySelector(x); return { me:q('.twturn.me'), map:q('.trvmap'), card:q('[data-tro]'), rel:q('[data-trp]'), boon:q('[data-twb]'), ev:q('[data-tre]'), camp:q('#trvrest'), shop:q('.trvbuy'), ok:q('#trvok'), end:!st.tw && q('#trvok'), lob:q('.lobby'), busy, ttl:(document.querySelector('#ovt') || {}).textContent || '' }; });
   if (s.end) { await shot('end'); await pg.click('#trvok'); break; } if (s.busy) { await shot('fight'); continue; } if (s.lob) { await shot('lobby'); continue; }
   if (s.map && s.me && !seen.has('map_me')) { const c = await pg.evaluate(() => TWD.cur && [TWD.cur.rk, JSON.stringify(TWD.cur.W.cls), TWD.cur.P.map(x => x.c.sk.length + '/' + (x.c.xs || []).length).join(' ')]); console.log('duo : rang, classes, cartes/soutien', JSON.stringify(c)); }
   if (s.map && s.me) { await shot('map_me'); await pg.evaluate(() => document.querySelector('.trvn.av[data-trn]').click()); continue; } if (s.map) { await shot('map_wait'); continue; }
   if (s.boon) { await shot('boon'); await pg.click('[data-twb]'); continue; }
   if (s.rel) { await shot('relic'); await pg.click('[data-trp]'); continue; } if (s.card) { await shot(/Départ/.test(s.ttl) ? 'start' : 'card'); await pg.click('[data-tro]'); continue; }
   if (s.ev) { await shot('event'); await pg.click('[data-tre]'); continue; } if (s.camp) { await shot('camp'); await pg.click('#trvtrain'); continue; }
   if (s.shop) { await shot('shop'); await pg.click('[data-trb].trvbb:not(.no)').catch(() => {}); await pg.waitForTimeout(100); await shot('shop2'); await pg.click('#trvok'); continue; } if (s.ok) { await shot('ok_' + s.ttl.replace(/[^a-zA-Zé]/g, '').slice(0, 10)); await pg.click('#trvok'); continue; } }
  console.log(W, JSON.stringify(await pg.evaluate(() => ({ h:(st.trvH || [])[0], rk:[st.trvRk, st.trvRw], sh:st.roster.map(b => b.sh || 0), tw:!!st.tw, atk:st.roster.map(b => b.atk) }))));
  await pg.close(); }
 console.log('erreurs', errs.slice(0, 6)); await br.close(); })();
