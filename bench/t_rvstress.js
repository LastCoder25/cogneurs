// rechargements de la liste d'adversaires en rafale (relance, montée de niveau, changement de cogneur, combat) : aucune erreur attendue. Aucun réseau.
const { chromium } = require('playwright'); const w = +process.argv[2] || 390;
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:w, height:900 } }); const er = [];
 pg.on('pageerror', e => er.push('PE ' + String(e).slice(0, 200))); pg.on('console', m => { if (m.type() === 'error') er.push('CE ' + m.text().slice(0, 200)); });
 const cd = await pg.context().newCDPSession(pg); await cd.send('Emulation.setCPUThrottlingRate', { rate: +(process.env.CPU || 1) });
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:__dirname + '/lib.js' });
 await pg.evaluate(async () => { Math.random = seeded(hash('rs')); for (const [n, l] of [['Aa', 12], ['Bb', 25]]) { const b = __B.player(l, 'hasard'); b.name = n; b.fights = 10; st.roster.push(b); b.rivals = rivalsFor(b); b.rvv = RIV_VER; } cur = 0; try { closeOv(); } catch (_) {} if (typeof selectSlot === 'function') selectSlot(0); });
 await pg.waitForTimeout(800);
 for (let i = 0; i < 40; i++) {
  const act = i % 8;
  await pg.evaluate(a => { const b = me(); try {
   if (a === 0) { rivalsBg(b, () => rvDone(b)); renderSide(); }
   else if (a === 1) { rivalsBg(b, () => rvDone(b)); rivalsBg(b, () => rvDone(b)); }
   else if (a === 2) { const o = document.getElementById('reroll'); if (o) o.click(); else rivalsBg(b, () => rvDone(b)); }
   else if (a === 3) { giveXp(b, 400); renderSide(); }
   else if (a === 4) { selectSlot(cur === 0 ? 1 : 0); }
   else if (a === 5) { rivalsBg(b, () => rvDone(b)); selectSlot(cur === 0 ? 1 : 0); }
   else if (a === 6) { rivalsNow(b); renderSide(); }
   else { rivalsBg(b, () => rvDone(b)); const e = document.querySelector('[data-f]'); if (e) e.click(); }
  } catch (e) { window.__ex = (window.__ex || []).concat(a + ':' + e.message); } }, act);
  await pg.waitForTimeout(150 + (i % 3) * 400);
 }
 await pg.waitForTimeout(6000);
 const ex = await pg.evaluate(() => ({ ex: window.__ex || [], r: st.roster.map(b => (b.rivals || []).length), busy: typeof busy !== 'undefined' ? busy : '?' }));
 console.log(JSON.stringify(ex), JSON.stringify(er.slice(0, 8))); await br.close(); })();
