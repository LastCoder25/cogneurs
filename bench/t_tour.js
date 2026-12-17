// Test de la Tour 1→100 (v1.605) : paliers, XP/Renommée à la 1re fois, pièce de palier, reprise au palier, réincarnation. Réseau bloqué.
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:390, height:800 } }); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 const LV = +(process.argv[2] || 40); const out = await pg.evaluate(async (LV) => {
  const R = [], b = __B.player(LV, 'tank'); b.name = 'Testa'; st.roster = [b]; cur = 0; b.xp = 0;
  window.fight = async (A, B) => simulate(A, B); window.wait = async () => {};
  // clique automatique : toujours monter, sauf si on a déjà fait 'stopAt' étages
  let stopAt = 99; const iv = setInterval(() => { const g = document.querySelector('#twgo'), s = document.querySelector('#twstop'); if (g) { const m = /étage (\d+)/.exec(g.textContent); (m && +m[1] > stopAt ? s : g).click(); } }, 20);
  const dump = (t) => { const T = b.tw; R.push(`${t} : cp ${T.cp} lb ${T.lb} best ${T.best} lp ${T.lp} xp ${b.xp}/lvl ${b.lvl} coffre ${typeof lootN === 'function' ? lootN(b) : '?'} ren ${st.ren}`); };
  busy = false; b.rivals = [makeRival(LV)]; tzInit(b); dump('avant'); R.push('busy ' + busy + ' pending ' + JSON.stringify(b.pending) + ' done ' + twDone(b) + ' take ' + lootCanTake(b) + ' lvl ' + b.lvl);
  const lv0 = b.lvl, xp0 = b.xp; await playTower(b); dump('jour 1');
  b.twDay = ''; const cp1 = b.tw.cp, lb1 = b.tw.lb; stopAt = lb1 + 1; const ren1 = st.ren;
  await playTower(b); dump('jour 2'); R.push(`jour 2 : départ étage ${cp1 + 1}, Renommée gagnée ${st.ren - ren1} (attendu 0 sans nouvel étage)`);
  clearInterval(iv); R.push('twStart ' + tzStart(b)); return R; }, LV);
 console.log(out.join('\n')); console.log('erreurs', errs); await br.close(); })();
