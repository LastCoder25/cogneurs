// migration des niveaux d'armes (3 niveaux pour toutes) : les dégâts ne baissent pas
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(), errs = []; const pg = await br.newPage(); pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:__dirname + '/lib.js' });
 const R = await pg.evaluate(() => { const out = [];
  for (const id of ['epee', 'hache', 'espadon', 'marteau', 'dague']) { if (!SK[id]) continue;
   for (const q of [0, 2, 4]) { const N0 = WMAXQ[q]*(SK[id].two ? 2 : 1); const row = { id, q, N0, m: [] };
    for (let n = 1; n <= N0; n++) { const bk = n === N0 ? 3 : 0; row.m.push(n + '->' + wlvNew(n, N0, !!SK[id].two, bk)); }
    out.push(row.id + ' q' + q + ' N0=' + N0 + ' ' + row.m.join(' ')); } }
  return out; });
 console.log(R.join('\n'), '\nerreurs', errs); await br.close(); })();
