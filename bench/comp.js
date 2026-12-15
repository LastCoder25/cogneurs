const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const pg = await br.newPage();
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 console.log(await pg.evaluate(() => { window.__DEVP = 1; window.__CHE = 3; const o = [];
  for (const prof of ['hasard', 'armes']) { const T = {}; const add = (k, v = 1) => T[k] = (T[k] || 0) + v; Math.random = seeded(hash('cmp' + prof));
   for (let v = 0; v < 20; v++) { const b = __B.player(50, prof); add('cartes', b.sk.length); add('armes', b.sk.filter(isWpn).length); add('armesEnMain', weaponsEq(b).length); add('rack', (b.ar || []).length); add('tech', b.sk.filter(k => WT[k]).length); add('passifs', b.sk.filter(k => SK[k] && (SK[k].k === 'Passif' || SK[k].k === 'Booster')).length); add('sorts', b.sk.filter(k => SK[k] && SK[k].k === 'Sort').length); add('pets', b.sk.filter(isPet).length); add('rk', Object.keys(b.rk || {}).length); add('wqMoy', Object.values(b.wq || {}).reduce((a, x) => a + x, 0)/Math.max(1, Object.keys(b.wq || {}).length)); add('evoArmes', b.sk.filter(k => wEv(k)).length); }
   o.push(prof + ' ' + Object.entries(T).map(([k, v]) => `${k} ${(v/20).toFixed(1)}`).join(' · ')); }
  return o.join('\n'); }));
 await br.close(); })();
