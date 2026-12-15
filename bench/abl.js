const { chromium } = require('playwright'); const fs = require('fs');
const [,, L, prof, lives, seed, out, src = '/home/user/cogneurs'] = process.argv;
(async () => { const br = await chromium.launch(); const pg = await br.newPage();
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + src + '/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 const res = await pg.evaluate(({ L, prof, lives, seed }) => { window.__DEVP = 1; let s = +seed; Math.random = () => { s = (s*1664525 + 1013904223) >>> 0; return s/4294967296; };
  const R = []; for (let i = 0; i < 20; i++) R.push(makeRival(+L, 'humain'));
  const wr = b => { let w = 0, n = 0; for (const r of R) for (let k = 0; k < 6; k++) { Math.random = seeded(hash('a' + n)); w += simulate(b, r).at(-1).win === 0 ? 1 : 0; n++; } return w/n; };
  const agg = {};
  for (let v = 0; v < +lives; v++) { Math.random = seeded(hash('p' + v + prof + seed)); const b = __B.player(+L, prof); const w0 = wr(b);
   for (const id of b.sk) { if (!SK[id] || isWpn(id)) continue; const c = JSON.parse(JSON.stringify(b)); c.sk = c.sk.filter(k => k !== id); const d = w0 - wr(c);
    const a = agg[id] || (agg[id] = { n:0, d:0, k:SK[id].k, nm:SK[id].n, al:SK[id].alias || '' }); a.n++; a.d += d; } }
  return Object.entries(agg).map(([id, a]) => ({ id, k:a.k, nm:a.nm, al:a.al, n:a.n, d:+(100*a.d/a.n).toFixed(1) })).sort((x, y) => y.d - x.d); }, { L, prof, lives, seed });
 fs.writeFileSync(out, JSON.stringify(res)); await br.close(); })();
