const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const pg = await br.newPage();
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 console.log(await pg.evaluate(() => { window.__DEVP = 1; PSPD.k = 1; PSPD.s = 0; PSW.k = 1; const T = [{}, {}];
  for (let v = 0; v < 15; v++) { Math.random = seeded(hash('x' + v)); const b = __B.player(90, 'hasard'); b.sk = b.sk.filter(k => !isPet(k)); b.sk.push('chien'); const R = [0, 1, 2].map(i => calibrate(b, makeRival(90), 0.5));
   const c = JSON.parse(JSON.stringify(b)); c.sk.push('panthere');
   [b, c].forEach((f, j) => { const t = T[j]; for (const r of R) for (let k = 0; k < 10; k++) { Math.random = seeded(hash('k' + v + k)); const ev = simulate(f, r); const add = (n, x) => t[n] = (t[n] || 0) + x; add('n', 1); add('win', ev.at(-1).win === 0); add('ev', ev.length); add('hpEnd0', ev.at(-1).hp[0]); add('hpEnd1', ev.at(-1).hp[1]);
     for (const e of ev) { add('k:' + e.a + ':' + e.k, 1); if (e.k === 'combo') add('combo:' + e.a + ':' + e.n, 1); const h = e.h || (e.hits && e.hits[0]); if (h) { if (e.a === 0 && e.k !== 'pet') add('pDmg', (e.hits ? e.hits.reduce((x, y) => x + (y.dmg || 0), 0) : h.dmg || 0)); if (e.a === 0 && e.k === 'pet') add('petDmg', h.dmg || 0); if (e.a === 1 && e.tp == null && e.k !== 'pet') add('rDmgOnMe', (e.hits ? e.hits.reduce((x, y) => x + (y.dmg || 0), 0) : h.dmg || 0)); if (e.a === 1) { add('rheal', h.heal || 0); if (e.tp != null) add('rHitPet', 1); } } if (e.k === 'ult') add('ult' + e.a, 1); } } }); }
  const o = []; const keys = new Set([...Object.keys(T[0]), ...Object.keys(T[1])]); for (const k of [...keys].sort()) { const a = (T[0][k] || 0)/T[0].n, b2 = (T[1][k] || 0)/T[1].n; if (Math.abs(a - b2) > 0.05*Math.max(1, Math.abs(a)/5) || k === 'win') o.push(`${k}: ${a.toFixed(2)} → ${b2.toFixed(2)}`); } return o.join('\n'); }));
 await br.close(); })();
