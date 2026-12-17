// gain de victoires d'un renfort (rareté 0..4) sur une arme / un passif / un animal / tout ; rivaux calibrés à 50 % sur le cogneur sans renfort
const { chromium } = require('playwright');
const [,, L, lives] = process.argv;
(async () => { const br = await chromium.launch(); const pg = await br.newPage();
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 const res = await pg.evaluate(({ L, lives }) => { const O = {}, N = {};
  for (let v = 0; v < +lives; v++) { Math.random = seeded(hash('p' + v)); const b = __B.player(+L, 'hasard'); if (!b.sk.some(isPet)) b.sk.push('chat');
   const rv = []; for (let i = 0; i < 4; i++) { Math.random = seeded(hash('c' + v + i)); rv.push(calibrate(b, makeRival(+L, 'humain'), 0.5)); }
   const wr = c => { let w = 0, n = 0; for (const r of rv) for (let k = 0; k < 12; k++) { Math.random = seeded(hash('a' + v + ':' + n)); w += simulate(c, r).at(-1).win === 0 ? 1 : 0; n++; } return 100*w/n; };
   const w0 = wr(b), el = dbEligible(b), kinds = { arme:el.filter(i => dbKind(b, i) === 'arme'), passif:el.filter(i => dbKind(b, i) === 'passif'), animal:el.filter(i => dbKind(b, i) === 'animal') };
   for (const q of [0, 2, 4]) { for (const k of ['arme', 'passif', 'animal', 'tout']) { const ids = k === 'tout' ? el : kinds[k]; if (!ids.length) continue; const c = JSON.parse(JSON.stringify(b)); c.dboost = {}; for (const i of ids) c.dboost[i] = q; const key = k + q; O[key] = (O[key] || 0) + wr(c) - w0; N[key] = (N[key] || 0) + 1; } } }
  const o = {}; for (const k in O) o[k] = +(O[k]/N[k]).toFixed(1); return o; }, { L, lives });
 console.log(L, JSON.stringify(res)); await br.close(); })();
