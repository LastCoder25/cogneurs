// victoires par rareté d'arme (une main : épée ; deux mains : espadon), arme au niveau max, rivaux calibrés sur le cogneur nu
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(), errs = []; const pg = await br.newPage(); pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:__dirname + '/lib.js' });
 const LS = (process.env.LS || '30,60').split(',').map(Number);
 const R = await pg.evaluate(LS => { const sv = Math.random, o = [];
  for (const L of LS) { const res = {};
   for (let v = 0; v < 10; v++) { Math.random = seeded(hash('ww' + L + v)); const b = __B.player(L, 'hasard'); b.sk = b.sk.filter(i => !isWpn(i) && i !== 'bouclier'); b.wq = {}; b.lv = {}; b.wp = {};
    const R = []; for (let i = 0; i < 6; i++) { Math.random = seeded(hash('wr' + L + v + i)); R.push(calibrate(b, makeRival(L, 'humain'), 0.5)); }
    for (const id of ['epee', 'espadon']) for (const q of [0, 2, 4]) { const c = JSON.parse(JSON.stringify(b)); c.sk.push(id); c.wq = { [id]:q }; c.lv = { [id]:3 }; c.wp = { [id]:3 }; let w = 0, k = 0;
      for (const r of R) for (let j = 0; j < 10; j++) { Math.random = seeded(hash('s' + k++)); w += simulate(c, r).at(-1).win === 0 ? 1 : 0; } (res[id + ' q' + q] = res[id + ' q' + q] || []).push(w / k); } }
   o.push('niv ' + L + ' : ' + Object.entries(res).map(([k, a]) => k + ' ' + Math.round(100*a.reduce((x, y) => x + y, 0)/a.length) + '%').join(' · ')); }
  Math.random = sv; return o; }, LS);
 console.log(R.join('\n'), '\nerreurs', errs.slice(0, 3)); await br.close(); })();
