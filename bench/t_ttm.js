// Traversée en équipe (étape 1, drapeau TRVT.on) : parcours complet 3 ou 5 cogneurs, hors ligne. argv : dossier, n, largeur
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(), out = process.argv[2] || '/tmp/ttm', N = +(process.argv[3] || 3), W = +(process.argv[4] || 390), errs = []; require('fs').mkdirSync(out, { recursive:true });
 const pg = await br.newPage({ viewport:{ width:W, height:780 } }); pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:__dirname + '/lib.js' });
 await pg.addInitScript(() => { window.__MAN = !!0; }); if (process.env.MAN) await pg.evaluate(() => { window.__MAN = true; });
 await pg.evaluate(N => { TRVT.on = true; TRVT.days = 1; if (window.__MAN) st.man = true; Math.random = seeded(hash('tt')); for (let i = 0; i < N; i++) { const b = __B.player(25 + i*3, 'hasard'); b.name = ['Brakka','Ysolde','Tarn','Mira','Odo'][i]; b.fights = 10; b.rivals = [makeRival(25, 'humain')]; st.roster.push(b); } try { closeOv(); } catch (_) {} busy = false; save(); }, N);
 await pg.evaluate(() => { DUNOPEN.add('xsolo'); openHome('donjons'); }); await pg.waitForTimeout(500);
 await pg.evaluate(() => { baseSpeed = 8; }); await pg.screenshot({ path:out + `/tt_panel_${W}.png` }); await pg.click(`[data-ttm="${N}"]`); await pg.waitForSelector('#xcgo'); await pg.waitForTimeout(250); await pg.screenshot({ path:out + `/tt_cls_${W}.png` }); await pg.click('#xcgo');
 let mt = 0, picks = 0, nodes = 0, shot = 0, fshot = 0, end = '';
 for (let t = 0; t < 6000; t++) { await pg.waitForTimeout(100); const s = await pg.evaluate(() => ({ c:!!document.querySelector('[data-xp]'), n:!!document.querySelector('[data-trn]'), ok:!!document.querySelector('#trvok'), cr:!!crowd, e:(document.querySelector('#ovt') || {}).textContent || '' }));
  if (/Traversée réussie|Fin de la Traversée|abandonnée/.test(s.e)) { end = s.e; break; }
  if (s.c) { await pg.waitForTimeout(120); if (shot < 2 && picks === 0 || picks === N*3) await pg.screenshot({ path:out + `/tt_card_${W}_${shot++}.png` }); await pg.evaluate(() => { const c = [...document.querySelectorAll('[data-xp]')]; (c.find(x => x.classList.contains('ocat-sup')) || c[0]).click(); }); picks++; continue; }
  if (s.ok) { await pg.evaluate(() => document.querySelector('#trvok').click()); continue; }
  if (s.n) { if (nodes === 1) await pg.screenshot({ path:out + `/tt_map_${W}.png` }); await pg.evaluate(() => { const n = [...document.querySelectorAll('[data-trn]')], b = n.find(x => x.dataset.trn === 'b'); (b || n[Math.floor(Math.random()*n.length)]).click(); }); nodes++; continue; }
  if (process.env.MAN) { const m = await pg.evaluate(() => { const g = document.getElementById('mdgo'); if (g) { g.click(); return 'go'; } const t = [...document.querySelectorAll('#mdp .mdt:not(.off)')]; if (t.length) { t[t.length > 1 ? 1 : 0].click(); return 'sel'; } return ''; }); if (m) { mt = (typeof mt === 'number' ? mt : 0) + (m === 'sel' ? 1 : 0); global.__mt = (global.__mt || 0) + (m === 'sel' ? 1 : 0); if (m === 'sel' && global.__mt === 3) { await pg.waitForTimeout(600); await pg.screenshot({ path:out + `/tt_man_${W}.png` }); } continue; } }
  if (s.cr) { if (fshot < 1 && picks >= N*3) { await pg.waitForTimeout(2000); await pg.screenshot({ path:out + `/tt_fight_${W}.png` }); fshot++; } await pg.evaluate(() => { skipNow = true; speed = 14; }); } }
 await pg.waitForTimeout(300); await pg.screenshot({ path:out + `/tt_end_${W}.png` });
 console.log(N, W, 'choix', picks, 'cases', nodes, 'fin', end, JSON.stringify(await pg.evaluate(() => ({ T:st.trvT && { won:st.trvT.won, d:st.trvT.d, lv:st.trvT.lv, hp:st.trvT.hp }, H:st.trvTH && st.trvTH[0], atk:st.roster.map(b => b.atk && b.atk.x), sh:st.roster.map(b => b.sh || 0), xcx:st.xcx, txt:(document.querySelector('#ovc') || {}).innerText.slice(0, 260) }))));
 console.log('choix manuels', global.__mt || 0); console.log('erreurs', errs.slice(0, 5)); await br.close(); })();
