// plantage signalé : combat standard depuis la liste d'adversaires, puis rechargement de la liste. Aucun réseau.
const { chromium } = require('playwright'); const w = +process.argv[2] || 390;
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:w, height:900 }, deviceScaleFactor:1 }); const er = []; pg.on('pageerror', e => er.push(String(e))); pg.on('console', m => { if (m.type() === 'error') er.push('console: ' + m.text()); });
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:__dirname + '/lib.js' });
 await pg.evaluate(async () => { Math.random = seeded(hash('fb')); const b = __B.player(+(window.LV || 12), 'hasard'); b.name = 'Brakka'; b.fights = 10; st.roster.push(b); b.rivals = rivalsFor(b); b.rvv = RIV_VER; cur = 0; try { closeOv(); } catch (_) {} ovEl.hidden = true; try { refresh(); } catch (_) {} await new Promise(r => setTimeout(r, 4000)); });
 for (let round = 0; round < 3; round++) {
  const log = [];
  await pg.evaluate(() => { const o = document.getElementById('fsopen'); if (o) o.click(); }); await pg.waitForTimeout(800);
  const n = await pg.evaluate(() => { const e = document.querySelector('[data-f]'); if (e) { e.click(); return 1; } return 0; }); log.push('foe ' + n);
  for (let t = 0; t < 90; t++) { await pg.waitForTimeout(1000);
   const st = await pg.evaluate(() => { const bb = [...document.querySelectorAll('#ov button, #ov .go, #pnext')].filter(x => x.offsetParent && /Suivant|Continuer|Valider|Fermer|Terminer|Compris|Au coffre|Choisir/i.test(x.textContent + (x.id || ''))); if (bb[0]) { const t = bb[0].textContent.trim().slice(0, 14); bb[0].click(); return 'click ' + t; } return 'foes ' + document.querySelectorAll('button[data-f]').length + ' hidden ' + ovEl.hidden + ' busy ' + busy; });
   if (t % 8 === 0) log.push(t + ':' + st); if (/^foes [1-9].*busy false/.test(st) && t > 8) break; }
  console.log('round', round, log.join(' | '), JSON.stringify(er)); }
 await pg.screenshot({ path:'/tmp/foesback_' + w + '.png' }); await br.close(); })();
