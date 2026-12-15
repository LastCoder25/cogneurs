// durée réelle des combats (cogneurs « hasard » contre rivaux calibrés 50 %) : actions par combat du joueur (sorts, coups, compétences), de ses familiers, de l'adversaire ; cfg = JS exécuté dans la page
const { chromium } = require('playwright');
const [,, Ls, lives, cfg = ''] = process.argv;
(async () => { const br = await chromium.launch(); const pg = await br.newPage();
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 const res = await pg.evaluate(({ Ls, lives, cfg }) => { window.__DEVP = 1; if (cfg) (0, eval)(cfg); const out = {};
  const SKIP = new Set(['combo', 'burn', 'tox', 'end', 'frozen', 'stunned', 'held', 'react', 'second', 'potion', 'rise', 'pet']);
  for (const L of Ls.split(',').map(Number)) { let n = 0, a = 0, ap = 0, b = 0, bp = 0, rx = 0; Math.random = seeded(hash('r')); const R = []; for (let i = 0; i < 6; i++) R.push(makeRival(L, 'humain'));
   for (let v = 0; v < +lives; v++) { Math.random = seeded(hash('p' + v)); const p = __B.player(L, 'hasard'); const RC = R.map(r => { Math.random = seeded(hash('c' + v)); return calibrate(p, r, 0.5); });
    for (const r of RC) for (let k = 0; k < 4; k++) { Math.random = seeded(hash('a' + k + v)); const ev = simulate(p, r); n++;
     for (const e of ev) { if (e.k === 'react' && e.by === 0) rx++; if (e.k === 'pet') { if (e.a === 0) ap++; else bp++; continue; } if (SKIP.has(e.k) || e.follow) continue; if (e.a === 0) a++; else if (e.a === 1) b++; } } }
   out[L] = { joueur:+(a/n).toFixed(1), famJ:+(ap/n).toFixed(1), adv:+(b/n).toFixed(1), famA:+(bp/n).toFixed(1), reactions:+(rx/n).toFixed(3) }; }
  return out; }, { Ls, lives, cfg });
 console.log(cfg || 'actuel', JSON.stringify(res)); await br.close(); })();
