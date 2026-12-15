// poids de l'équipement en VICTOIRES : rivaux calibrés à 50 % sur le cogneur NU, puis 8 pièces de rareté q au niveau du cogneur. cfg = JS exécuté avant.
const { chromium } = require('playwright'); const [,, Ls = '20,40,60,90', lives = '10', cfg = ''] = process.argv;
(async () => { const br = await chromium.launch(); const pg = await br.newPage(); await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:__dirname + '/lib.js' });
 console.log(cfg || 'actuel', JSON.stringify(await pg.evaluate(({ Ls, lives, cfg }) => { window.__DEVP = 1; if (cfg) (0, eval)(cfg); const out = {};
  const wr = (b, RR) => { let w = 0, n = 0; for (const r of RR) for (let k = 0; k < 6; k++) { Math.random = seeded(hash('a' + n)); w += simulate(b, r).at(-1).win === 0 ? 1 : 0; n++; } return w/n; };
  for (const L of Ls.split(',').map(Number)) { const o = { q0:0, q2:0, q4:0, nu:0 };
   for (let v = 0; v < +lives; v++) { Math.random = seeded(hash('p' + v + L)); const b = __B.player(L, 'hasard'); b.gear = {}; const RC = Array.from({ length:5 }, (_, j) => { Math.random = seeded(hash('c' + v + j + L)); return calibrate(b, makeRival(L, 'humain'), 0.5); });
    o.nu += wr(b, RC)/+lives;
    for (const q of [0, 2, 4]) { const c = JSON.parse(JSON.stringify(b)); c.gear = {}; Math.random = seeded(hash('g' + v + q)); for (const s of Object.keys(GSLOT)) { const it = gearMake(c, L, Math.min(q, L < 6 ? 2 : L < 12 ? 3 : 4)); it.s = s.startsWith('ring') ? 'ring' : s; it.g = null; gearFill(it, c); c.gear[s] = it; } o['q' + q] += wr(c, RC)/+lives; } }
   for (const k in o) o[k] = Math.round(o[k]*100); out[L] = o; } return out; }, { Ls, lives, cfg }))); await br.close(); })();
