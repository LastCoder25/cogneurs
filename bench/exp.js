// expédition à deux, sans animation : vagues atteintes par des duos « hasard » (cartes temporaires choisies au hasard) ; cfg = JS exécuté dans la page
const { chromium } = require('playwright');
const [,, Ls, n, cfg = ''] = process.argv;
(async () => { const br = await chromium.launch(); const pg = await br.newPage();
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 console.log(cfg || 'actuel', JSON.stringify(await pg.evaluate(({ Ls, n, cfg }) => { window.__DEVP = 1; if (cfg) (0, eval)(cfg); const out = {};
  for (const L of Ls.split(',').map(Number)) { const H = Array(EXPN + 1).fill(0);
   for (let t = 0; t < +n; t++) { Math.random = seeded(hash('d' + t + L)); const T = [__B.player(L, window.__P0 || 'hasard'), __B.player(L, window.__P1 || 'hasard')].map(b => cleanFoe(snapOf(b))), tmp = [[], []], sd = 1000 + t; let won = 0; const cb = EXPC.on ? expCombo(T) : null; if (cb) { cb.c.forEach((id, i) => { if (id) tmp[i].push(id); }); (out.cb ||= {})[cb.k] = (out.cb[cb.k] || 0) + 1; }
    for (let k = 1; k <= EXPN; k++) { const TA = T.map((x, i) => Object.assign({}, x, { sk:x.sk.concat(tmp[i]) })), foes = expFoes(sd, k, L, EXPC.base ? T : TA, window.__XT != null ? EXPT.indexOf(L) : null); Math.random = seeded(hash(sd + ':xm' + k)); if (simulateMelee(TA, foes).at(-1).win !== 0) break; won = k;
     for (const i of [0, 1]) { const o = expOffers(sd, k, i, TA[i]); if (o.length && !window.__NOC) tmp[i].push(o[(t + k + i) % o.length]); } }
    H[won]++; }
   const avg = H.reduce((a, v, i) => a + v*i, 0)/n; out[L] = { moyenne:+avg.toFixed(1), reussite:+(100*H[EXPN]/n).toFixed(0), dist:H }; }
  return out; }, { Ls, n, cfg })));
 await br.close(); })();
