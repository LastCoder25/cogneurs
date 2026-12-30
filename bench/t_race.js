// parité des races : victoires de chaque race (profils hasard/armes2/sorts2) contre des rivaux HUMAINS bruts du même niveau ; usage : t_race.js 12,30 8
const { chromium } = require('playwright'); const [,, LV = '12,30', lives = '8', RACES = 'humain,robot,squelette,orc,golem,elem', CFG = ''] = process.argv;
(async () => { const br = await chromium.launch(), pg = await br.newPage(), er = []; pg.on('pageerror', e => er.push(String(e))); await pg.route(/^(?!file:)/, r => r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:'/home/user/cogneurs/bench/lib.js' });
 const res = await pg.evaluate(({ LV, lives, RACES, CFG }) => { window.__DEVP = 1; if (CFG) (0, eval)(CFG); const out = {};
  for (const L of LV.split(',').map(Number)) { Math.random = seeded(hash('rv' + L)); delete window.__RACE; const R = []; for (let i = 0; i < 8; i++) R.push(makeRival(L, 'humain'));
   for (const rc of RACES.split(',')) { window.__RACE = rc === 'humain' ? undefined : rc; const o = {};
    for (const pr of ['hasard', 'armes2', 'sorts2']) { let w = 0, n = 0; for (let v = 0; v < +lives; v++) { Math.random = seeded(hash('p' + L + pr + v)); const c = __B.player(L, pr); for (const rv of R) for (let t = 0; t < 3; t++) { Math.random = seeded(hash('d' + n)); w += simulate(c, rv).at(-1).win === 0 ? 1 : 0; n++; } } o[pr] = +(100*w/n).toFixed(0); }
    (out[L] = out[L] || {})[rc] = o; } }
  return out; }, { LV, lives, RACES, CFG }); console.log(JSON.stringify(res), er.slice(0, 3)); await br.close(); })();
