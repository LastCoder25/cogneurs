// expédition SOLO (1 cogneur contre 1 adversaire par vague), paliers à niveau fixe ; argv : niveaux, n, facteur de niveau solo
const { chromium } = require('playwright');
const [,, Ls, n, cfg = ''] = process.argv;
(async () => { const br = await chromium.launch(); const pg = await br.newPage();
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 console.log(cfg || 'actuel', JSON.stringify(await pg.evaluate(({ Ls, n, cfg }) => { window.__DEVP = 1; if (cfg) (0, eval)(cfg); const out = {};
  for (const L of Ls.split(',').map(Number)) { const H = Array(EXPN + 1).fill(0), xt = EXPT.indexOf(L);
   for (let t = 0; t < +n; t++) { Math.random = seeded(hash('s' + t + L)); const T = cleanFoe(snapOf(__B.player(L, 'hasard'))), tmp = [], sd = 2000 + t; let won = 0;
    for (let k = 1; k <= EXPN; k++) { const TA = Object.assign({}, T, { sk:T.sk.concat(tmp) }), foes = expFoes(sd, k, L, null, xt, 1); Math.random = seeded(hash(sd + ':xm' + k)); if (simulateMelee([TA], foes).at(-1).win !== 0) break; won = k;
     const o = expOffers(sd, k, 0, TA); if (o.length) tmp.push(o[(t + k) % o.length]); }
    H[won]++; }
   out[L] = { moyenne:+(H.reduce((a, v, i) => a + v*i, 0)/n).toFixed(1), reussite:+(100*H[EXPN]/n).toFixed(0) }; }
  return out; }, { Ls, n, cfg })));
 await br.close(); })();
