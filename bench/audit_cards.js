// audit : cartes qui ont des niveaux sans chemin pour monter, et cartes sans moyen d'améliorer leur rareté (lecture du code, pas de combat)
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const br = await chromium.launch(), pg = await br.newPage(); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:__dirname + '/lib.js' });
 const R = await pg.evaluate(() => { const o = []; const b = { sk:[], lvl:50, sq:{}, wq:{}, pq:{} };
  for (const id of cxUniverse()) { const v = SK[id]; if (!v || v.ult) continue; let ml = 1; try { ml = maxLv(id) || 1; } catch (e) {}
   const lvPath = [cardUp(id) ? 'carte+1' : '', USE_IDS.has(id) ? 'usage' : '', rSp(id) ? 'blocs' : '', isWpn(id) ? 'arme' : '', isPet(id) ? 'familier' : '', sEv(id) ? 'evo' : ''].filter(Boolean).join('+');
   let hasUPG = !!UPG[id]; const rarPath = [SQS.has(id) ? 'sq' : '', v.dun ? 'sq-donjon' : '', isWpn(id) ? 'wq' : '', isPet(id) ? 'pq' : '', (v.alias && v.k === 'Passif') ? 'pa' : '', dbKind(b, id) ? 'renfort' : ''].filter(Boolean).join('+');
   const hasRar = v.rar != null || typeof rarOf === 'function' && rarOf(id) != null;
   o.push({ id, n:v.n, k:v.k || '', ml, hasUPG, lvPath, rarPath, dun:!!v.dun, race:v.race || '', evo:!!sEv(id), fus:!!v.fus, rar:rarOf(id) }); }
  return o; });
 fs.writeFileSync('/tmp/audit_cards.json', JSON.stringify(R));
 const A = R.filter(x => (x.ml > 1 || x.hasUPG) && !x.lvPath), B = R.filter(x => !x.rarPath && !x.evo);
 const grp = L => { const g = {}; for (const x of L) { const k = (x.k || '?') + (x.dun ? ' (donjon)' : '') + (x.race ? ' [' + x.race + ']' : ''); (g[k] = g[k] || []).push(x.n); } return Object.fromEntries(Object.entries(g).map(([k, v]) => [k, v.length + ' : ' + [...new Set(v)].slice(0, 8).join(', ')])); };
 console.log('cartes', R.length, '\nA) niveaux sans chemin pour monter :', A.length, JSON.stringify(grp(A), null, 1), '\nB) sans moyen de changer de rareté :', B.length, JSON.stringify(grp(B), null, 1)); console.log(errs.slice(0, 3)); await br.close(); })();
