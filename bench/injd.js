// gain de victoires en AJOUTANT une carte (ids) à des cogneurs construits au hasard ; variantes de réglage via cfg (JS exécuté dans la page)
const { chromium } = require('playwright'); const fs = require('fs');
const [,, L, ids, lives, seed, out, cfg = ''] = process.argv;
(async () => { const br = await chromium.launch(); const pg = await br.newPage();
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 const res = await pg.evaluate(({ L, ids, lives, seed, cfg }) => { window.__DEVP = 1; if (cfg) (0, eval)(cfg);
  Math.random = seeded(hash('r' + seed)); const R = []; for (let i = 0; i < 20; i++) R.push(makeRival(+L, 'humain'));
  const wr = (b, RR) => { let w = 0, n = 0; for (const r of RR) for (let k = 0; k < 8; k++) { Math.random = seeded(hash('a' + n)); w += simulate(b, r).at(-1).win === 0 ? 1 : 0; n++; } return w/n; };
  const o = {}; for (const id of ids.split(',')) o[id] = { d:0, n:0 };
  for (let v = 0; v < +lives; v++) { Math.random = seeded(hash('p' + v + seed)); const b = __B.player(+L, 'hasard'); for (const id of ids.split(',')) b.sk = b.sk.filter(k => k !== id && (SK[k] || {}).alias !== id);
   const RC = (window.__CAL ? R.slice(0, 6).map(r => { Math.random = seeded(hash('c' + v)); return calibrate(b, r, 0.5); }) : R); const w0 = wr(b, RC); for (const id of ids.split(',')) { const c = JSON.parse(JSON.stringify(b)); c.sk.push(id); const w1 = wr(c, RC); o[id].d += w1 - w0; o[id].n++; (o._l ||= []).push([w0, w1, b.sk.filter(isPet).join("+"), JSON.stringify(petStats(c, id).dmg)]); } }
  for (const id in o) if (id !== "_l") o[id] = +(100*o[id].d/o[id].n).toFixed(1); return o; }, { L, ids, lives, seed, cfg });
 fs.writeFileSync(out, JSON.stringify(res)); console.log(L, cfg || 'actuel', JSON.stringify(res)); await br.close(); })();
