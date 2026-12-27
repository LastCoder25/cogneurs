// victoires selon la recharge de sorts : cfg variantes (JS dans la page) ; profil sorts2, rivaux calibrés 50 %
const { chromium } = require('playwright'); const fs = require('fs');
const [,, L, lives, seed, cfg = '', prof = 'sorts2', RX = ''] = process.argv;
(async () => { const br = await chromium.launch(); const pg = await br.newPage();
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 const res = await pg.evaluate(({ L, lives, seed, cfg, prof, RX }) => { if (RX) window.__RACEX = RX; window.__DEVP = 1; if (window.__RACEX) window.__RACE = window.__RACEX; Math.random = seeded(hash('r' + seed)); const R = []; for (let i = 0; i < 20; i++) R.push(makeRival(+L, 'humain'));
  const bs = []; for (let v = 0; v < +lives; v++) { Math.random = seeded(hash('p' + v + seed)); const b = __B.player(+L, prof); Math.random = seeded(hash('c' + v)); bs.push({ b, RC: R.slice(0, 6).map(r => calibrate(b, r, 0.5)) }); }
  const run = c => { if (c) (0, eval)(c); let w = 0, n = 0; for (const { b, RC } of bs) for (const r of RC) for (let k = 0; k < 10; k++) { Math.random = seeded(hash('a' + n)); w += simulate(b, r).at(-1).win === 0 ? 1 : 0; n++; } return +(100 * w / n).toFixed(1); };
  const o = {}; for (const c of cfg.split(';;')) { TURN.rest = 1; TURN.restE = 2; for (const k in SCDX) delete SCDX[k]; o[c || 'actuel'] = run(c); } return o; }, { L, lives, seed, cfg, prof, RX });
 console.log(L, prof, JSON.stringify(res)); await br.close(); })();
