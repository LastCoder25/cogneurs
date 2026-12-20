const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const pg = await br.newPage();
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 const r = await pg.evaluate(() => { window.__DEVP = 1; const o = {}; for (const L of [10, 30, 60]) { const R = []; for (let i = 0; i < 6; i++) R.push(makeRival(L, 'humain')); let det = 0, fst = 0, bras = 0, ven = 0, n = 0;
  for (let v = 0; v < 8; v++) { Math.random = seeded(hash('p' + v)); const b = __B.player(L, 'hasard'); for (const id of ['feu', 'poison', 'pyro', 'detona', 'festin']) if (!b.sk.includes(id)) b.sk.push(id);
   for (const rv of R) { Math.random = seeded(hash('a' + n++)); const ev = simulate(b, rv), s = JSON.stringify(ev); det += (s.match(/"det":/g) || []).length; fst += (s.match(/"fst":/g) || []).length; bras += (s.match(/Brasier ×/g) || []).length; ven += (s.match(/Venin ×|Virulence/g) || []).length; } }
  o[L] = { combats:n, det, fst, bras, ven }; } return o; });
 console.log(JSON.stringify(r)); await br.close(); })();
