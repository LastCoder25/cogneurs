// Traversée en équipe : reprise après rechargement (carte, choix de récompense en cours, combat interrompu)
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(), out = process.argv[2] || '/tmp/ttres', errs = []; require('fs').mkdirSync(out, { recursive:true });
 const pg = await br.newPage({ viewport:{ width:390, height:780 } }); pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 const boot = async () => { await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.evaluate(() => { TT_HIDE = false; }); await pg.addScriptTag({ path:__dirname + '/lib.js' }); await pg.evaluate(() => { TRVT.days = 1; }); };
 await boot();
 await pg.evaluate(() => { TRVT.days = 1; Math.random = seeded(hash('tt')); for (let i = 0; i < 3; i++) { const b = __B.player(25 + i*3, 'hasard'); b.name = ['Brakka','Ysolde','Tarn'][i]; b.fights = 10; b.rivals = [makeRival(25, 'humain')]; st.roster.push(b); } try { closeOv(); } catch (_) {} busy = false; save(); baseSpeed = 8; });
 await pg.evaluate(() => { DUNOPEN.add('xsolo'); openHome('donjons'); }); await pg.waitForTimeout(400);
 await pg.click('[data-ttm="3"]'); await pg.waitForSelector('#xcgo'); await pg.click('#xcgo');
 const step = async () => pg.evaluate(() => ({ c:!!document.querySelector('[data-xp]'), n:!!document.querySelector('[data-trn]'), ok:!!document.querySelector('#trvok'), cr:!!crowd, T:st.trvT && { won:st.trvT.won, ev:st.trvT.ev, hp:st.trvT.hp.join(','), nc:st.trvT.cs.length } }));
 const pick = () => pg.evaluate(() => { const c = [...document.querySelectorAll('[data-xp]')]; c[0].click(); });
 // 1) rechargement pendant le choix des 3 cartes de départ (après 2 choix)
 let p = 0; for (let t = 0; t < 400 && p < 2; t++) { await pg.waitForTimeout(100); const s = await step(); if (s.c) { await pick(); p++; await pg.waitForTimeout(200); } }
 console.log('avant reload 1', JSON.stringify(await step()));
 await boot(); const r1 = await pg.evaluate(() => ({ T:st.trvT && { ev:st.trvT.ev, nc:st.trvT.cs.length }, btn:(document.body.innerText.match(/reprendre/) || [''])[0] }));
 console.log('après reload 1', JSON.stringify(r1));
 await pg.evaluate(() => { baseSpeed = 8; DUNOPEN.add('xsolo'); openHome('donjons'); }); await pg.waitForTimeout(400); await pg.click('[data-ttm="3"]');
 // 2) finir les cartes puis jouer jusqu'au 1er combat ; reload au milieu du combat
 let fights = 0, reloaded = false, nodes = 0, rewardReload = false;
 for (let t = 0; t < 3000; t++) { await pg.waitForTimeout(100); const s = await step(); if (!s.T) break;
  if (s.c) { await pick(); if (s.T.ev && s.T.ev.k === 'reward' && !rewardReload && s.T.ev.i >= 1) { rewardReload = true; console.log('reload pendant récompense', JSON.stringify(s.T)); await boot(); console.log('après', JSON.stringify(await step())); await pg.evaluate(() => { baseSpeed = 8; DUNOPEN.add('xsolo'); openHome('donjons'); }); await pg.waitForTimeout(400); await pg.click('[data-ttm="3"]'); } continue; }
  { const q = await pg.evaluate(() => { const o = document.querySelector('[data-tre]'); if (o) { o.click(); return 1; } return 0; }); if (q) continue; }
  if (s.ok) { await pg.evaluate(() => document.querySelector('#trvok').click()); continue; }
  if (s.n) { await pg.evaluate(() => { const n = [...document.querySelectorAll('[data-trn]')], b = n.find(x => x.dataset.trn === 'b'); (b || n[Math.floor(Math.random()*n.length)]).click(); }); nodes++; continue; }
  if (s.cr) { if (!reloaded) { await pg.waitForTimeout(800); reloaded = true; console.log('reload en plein combat', JSON.stringify(await step())); await boot(); console.log('après', JSON.stringify(await step())); await pg.evaluate(() => { baseSpeed = 8; DUNOPEN.add('xsolo'); openHome('donjons'); }); await pg.waitForTimeout(400); await pg.screenshot({ path:out + '/res_panel.png' }); await pg.click('[data-ttm="3"]'); continue; } await pg.evaluate(() => { skipNow = true; speed = 14; }); } }
 await pg.waitForTimeout(300); await pg.screenshot({ path:out + '/res_end.png' });
 console.log('cases', nodes, 'reload récompense', rewardReload, 'reload combat', reloaded, JSON.stringify(await pg.evaluate(() => ({ T:!!st.trvT, H:st.trvTH && st.trvTH[0], txt:(document.querySelector('#ovc') || {}).innerText.slice(0, 160) }))));
 console.log('erreurs', errs.slice(0, 5)); await br.close(); })();
