// Épreuve d'endurance : les combats s'enchaînent seuls jusqu'à la défaite, sans question ni XP ; réseau bloqué, date fixée un vendredi.
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:390, height:800 } }); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.clock.setFixedTime(new Date('2026-12-18T12:00:00'));
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 const out = await pg.evaluate(async () => {
  const R = [], b = __B.player(40, 'tank'); b.name = 'Testa'; st.roster = [b]; cur = 0; busy = false; st.test = true; for (const k of ['hp','str','mag']) b[k] = Math.round(b[k]*6); b.rivals = [makeRival(40)];
  window.fight = async (A, B) => simulate(A, B); window.wait = async () => {};
  let seen = 0; const iv = setInterval(() => { if (document.querySelector('#encont')) seen = Math.max(seen, +/\((\d)\)/.exec(document.querySelector('#encont').textContent)?.[1] || 0); }, 100);
  const xp0 = b.xp, l0 = b.lvl; const t0 = Date.now(); await playEndurance(); clearInterval(iv);
  R.push(`durée ${Math.round((Date.now() - t0)/1000)} s, résultat ${JSON.stringify(b.enduRes)}, fenêtre de choix vue ${seen}, XP ${b.xp - xp0} niveau ${b.lvl - l0}`); return R; });
 console.log(out.join('\n')); console.log('erreurs', errs); await br.close(); })();
