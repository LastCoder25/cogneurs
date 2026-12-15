// fréquence des réactions élémentaires (côté du cogneur) par combat : cogneurs « hasard » tels quels, et avec une paire d'éléments ajoutée ; cfg = JS exécuté dans la page
const { chromium } = require('playwright'); const fs = require('fs');
const [,, L, sets, lives, seed, out, cfg = ''] = process.argv;
(async () => { const br = await chromium.launch(); const pg = await br.newPage();
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 const res = await pg.evaluate(({ L, sets, lives, seed, cfg }) => { window.__DEVP = 1; if (cfg) (0, eval)(cfg);
  Math.random = seeded(hash('r' + seed)); const R = []; for (let i = 0; i < 6; i++) R.push(makeRival(+L, 'humain'));
  const o = {}; for (const s of sets.split(',')) o[s] = { n:0, rx:{}, win:0, d:0 };
  for (let v = 0; v < +lives; v++) { Math.random = seeded(hash('p' + v + seed)); const b = __B.player(+L, 'hasard');
   const RC = R.map(r => { Math.random = seeded(hash('c' + v)); return calibrate(b, r, 0.5); });
   for (const s of sets.split(',')) { const c = JSON.parse(JSON.stringify(b)); if (s !== 'tel') { const ids = s.split('+'); c.sk = c.sk.filter(k => !ids.includes(k) && !ids.includes((SK[k]||{}).evo)); c.sk.push(...ids); }
    for (const r of RC) for (let k = 0; k < 8; k++) { Math.random = seeded(hash('a' + k + v)); const ev = simulate(c, r); o[s].n++; if (ev.at(-1).win === 0) o[s].win++; for (const e of ev) if (e.k === 'react' && e.by === 0) o[s].rx[e.rx] = (o[s].rx[e.rx] || 0) + 1; } } }
  for (const s in o) { const x = o[s]; for (const k in x.rx) x.rx[k] = +(x.rx[k]/x.n).toFixed(3); x.win = +(100*x.win/x.n).toFixed(1); delete x.d; } return o; }, { L, sets, lives, seed, cfg });
 fs.writeFileSync(out, JSON.stringify(res)); console.log(L, cfg || 'actuel', JSON.stringify(res)); await br.close(); })();
