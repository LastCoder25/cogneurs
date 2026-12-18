// Expédition en équipe (3 ou 5 de tes cogneurs, hors ligne) : parcours complet, captures du choix (rôles) et d'un combat. Aucun réseau. argv : dossier, n (3|5), largeur
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(), out = process.argv[2], N = +(process.argv[3] || 3), W = +(process.argv[4] || 390), errs = [];
 const pg = await br.newPage({ viewport:{ width:W, height:780 } }); pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:__dirname + '/lib.js' });
 await pg.evaluate(N => { Math.random = seeded(hash('xt')); for (let i = 0; i < N; i++) { const b = __B.player(25 + i*3, 'hasard'); b.name = ['Brakka','Ysolde','Tarn','Mira','Odo'][i]; b.fights = 10; b.rivals = [makeRival(25, 'humain')]; st.roster.push(b); } try { closeOv(); } catch (_) {} busy = false; st.expR = { 0:10, 1:10, 2:10, 't3:0':10, 't3:1':10, 't3:2':10, 't5:0':10, 't5:1':10, 't5:2':10 }; cur = 0; }, N);
 await pg.evaluate(() => { st.man = true; }); await pg.waitForTimeout(500); await pg.evaluate(() => { DUNOPEN.add('xsolo'); openHome('donjons'); }); await pg.waitForTimeout(400);
 await pg.evaluate(() => document.querySelector('[data-dk="xsolo"]').scrollIntoView({ block:'center' })); await pg.waitForTimeout(200); await pg.screenshot({ path:out + `/xt_panel_${W}.png` });
 await pg.evaluate(() => { baseSpeed = 8; }); await pg.click(`[data-xtm="${N}"]`); await pg.waitForTimeout(300); await pg.screenshot({ path:out + `/xt_tier_${N}_${W}.png` }); await pg.click('.xtc[data-xt="3"]'); await pg.waitForSelector('#xcgo'); await pg.waitForTimeout(250); if (process.env.MIX) await pg.evaluate(() => document.querySelector('[data-xr="1"] [data-xk="-"]').click()); await pg.waitForTimeout(200); await pg.screenshot({ path:out + `/xt_cls_${N}_${W}.png` }); await pg.click('.xcrow[data-xr="0"] [data-xk="tank"]'); await pg.click('.xcrow[data-xr="0"] [data-xs="esq"]'); await pg.click('#xcgo');
 let picks = 0, shot = 0, fshot = 0, mt = 0;
 for (let t = 0; t < 4000; t++) { await pg.waitForTimeout(120); const s = await pg.evaluate(() => ({ c:!!document.querySelector('[data-xp]'), e:!!document.querySelector('#xpok'), cr:!!crowd }));
  if (s.e) break;
  if (!global.__tg && await pg.evaluate(() => !!document.querySelector('#mdp .mdc'))) { global.__tg = 1; await pg.waitForTimeout(150); await pg.screenshot({ path:out + `/xt_target_${N}_${W}.png` }); }
  { const m = await pg.evaluate(() => { const g = document.getElementById('mdgo'); if (g) { g.click(); return 'go'; } const t = [...document.querySelectorAll('#mdp .mdt:not(.off)')]; if (t.length) { t[t.length > 1 ? 1 : 0].click(); return 'sel'; } return ''; }); if (m === 'sel') { mt++; if (mt === 2) { await pg.waitForTimeout(700); } if (mt === 2) await pg.screenshot({ path:out + `/xm_tiles_${W}.png` }); } }
  if (s.c) { await pg.waitForTimeout(150); if (shot < 3 && (picks === 0 || picks === N + 2 || picks === 3*N)) { await pg.screenshot({ path:out + `/xt_card_${N}_${W}_${shot++}.png` }); } await pg.evaluate(() => { const c = [...document.querySelectorAll('[data-xp]')]; (c.find(x => x.classList.contains('ocat-sup')) || c[0]).click(); }); picks++; continue; }
  if (s.cr && fshot < 1 && picks >= N*2) { await pg.waitForTimeout(2500); await pg.screenshot({ path:out + `/xt_fight_${N}_${W}.png` }); fshot++; }
  if (s.cr && mt > 6) await pg.evaluate(() => { skipNow = true; speed = 14; }); }
 await pg.waitForTimeout(300); await pg.screenshot({ path:out + `/xt_end_${N}_${W}.png` });
 console.log(N, W, 'tuiles', mt, 'choix', picks, JSON.stringify(await pg.evaluate(() => ({ f:st.roster.map(b => [b.name, b.fights, b.sh || 0]), atk:st.roster.map(b => b.atk), h:st.expH && st.expH[0], R:st.expR, txt:(document.querySelector('#ovc') || {}).innerText.slice(0, 160) }))));
 console.log('erreurs', errs.slice(0, 5)); await br.close(); })();
