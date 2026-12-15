// expédition « depuis zéro » (v1.517) : cogneurs vierges au niveau conseillé, cartes choisies au hasard ; argv : nf (1 solo / 2 duo), n, cfg
const { chromium } = require('playwright');
const [,, nf, n, cfg = '', Ls = ''] = process.argv;
(async () => { const br = await chromium.launch(); const pg = await br.newPage(); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500);
 console.log(nf, cfg || 'actuel', JSON.stringify(await pg.evaluate(({ nf, n, cfg, Ls }) => { if (cfg) (0, eval)(cfg); const out = {}; nf = +nf;
  const tiers = Ls ? Ls.split(',').map(Number) : EXPT; console.warn = () => {};
  for (const L of tiers) { const xt = EXPT.indexOf(L), H = Array(EXPN + 1).fill(0);
   for (let t = 0; t < +n; t++) { const sd = 5000 + t*7 + L; const T = Array.from({ length:nf }, (_, i) => expSeed(sd, ':xf' + i, () => expBlank('J' + i, null, L))); let won = 0;
    const rnd2 = seeded(hash('p' + sd)); const rd = r => T.forEach((c, i) => { const of = expSeed(sd, ':xl' + r + ':' + i, () => expOffs(c)); if (of.length) expSeed(sd, ':xa' + r + ':' + i, () => expAp(c, of[Math.floor(rnd2()*of.length)])); });
    for (let r = 1 - EXP0.st; r <= 0; r++) rd(r); if (nf === 2) { const cb = expCombo(T); cb.c.forEach((id, i) => { if (id && SK[id] && !T[i].sk.includes(id)) T[i].sk.push(id); }); }
    for (let k = 1; k <= EXPN; k++) { const foes = Array.from({ length:nf }, (_, j) => expFoe0(sd, k, j, expFLv(xt, L, nf), expNc(k, xt, nf))); Math.random = seeded(hash(sd + ':xm' + k)); if (simulateMelee(T, foes).at(-1).win !== 0) break; won = k; if (k < EXPN) rd(k); }
    H[won]++; }
   out[L] = { m:+(H.reduce((a, v, i) => a + v*i, 0)/n).toFixed(1), r:+(100*H[EXPN]/n).toFixed(0) }; }
  return out; }, { nf, n, cfg, Ls })), 'erreurs', errs.slice(0, 3));
 await br.close(); })();
