// gain de victoires de « Posture de défi » par rareté (0..4) et par niveau de classe/tank : cogneurs « hasard », rivaux calibrés 50 %
const { chromium } = require('playwright'); const fs = require('fs');
const [,, L, lives, seed, out, prof = 'hasard', cfg = '', CARD = 'posture', EXTRA = ''] = process.argv;
(async () => { const br = await chromium.launch(); const pg = await br.newPage();
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 const res = await pg.evaluate(({ L, lives, seed, prof, cfg, CARD, EXTRA }) => { window.__DEVP = 1; if (cfg) (0, eval)(cfg);
  Math.random = seeded(hash('r' + seed)); const R = []; for (let i = 0; i < 20; i++) R.push(makeRival(+L, 'humain'));
  const wr = (b, RR) => { let w = 0, n = 0; for (const r of RR) for (let k = 0; k < 8; k++) { Math.random = seeded(hash('a' + n)); w += simulate(b, r).at(-1).win === 0 ? 1 : 0; n++; } return w/n; };
  const o = {}; for (const q of [0, 1, 2, 3, 4]) o['q' + q] = { d:0, n:0 };
  for (let v = 0; v < +lives; v++) { Math.random = seeded(hash('p' + v + seed)); const b = __B.player(+L, prof); b.sk = b.sk.filter(k => k !== CARD); for (const x of EXTRA.split(',').filter(Boolean)) if (!b.sk.includes(x)) b.sk.push(x);
   const RC = R.slice(0, 6).map(r => { Math.random = seeded(hash('c' + v)); return calibrate(b, r, 0.5); }); const w0 = wr(b, RC);
   for (const q of [0, 1, 2, 3, 4]) { const c = JSON.parse(JSON.stringify(b)); c.sk.push(CARD); c.sq = Object.assign({}, c.sq, { [CARD]:q }); o['q' + q].d += wr(c, RC) - w0; o['q' + q].n++; } }
  for (const k in o) o[k] = +(100*o[k].d/o[k].n).toFixed(1); return o; }, { L, lives, seed, prof, cfg, CARD, EXTRA });
 fs.writeFileSync(out, JSON.stringify(res)); console.log(L, prof, JSON.stringify(res)); await br.close(); })();
