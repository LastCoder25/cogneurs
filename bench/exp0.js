// expédition « depuis zéro » (v1.517) : cogneurs vierges au niveau conseillé, cartes choisies au hasard ; argv : nf (1 solo / 2 duo), n, cfg
const { chromium } = require('playwright');
const [,, nf, n, cfg = '', Ls = ''] = process.argv, SMART = +(process.env.SMART || 0), PL = process.env.PL || '', XS = process.env.XS || '', CLS = process.env.CLS || '', RACE = process.env.RACE || ''; // CLS=tank,heal,melee : classes d'expédition par cogneur // XS=no : jamais de carte de soutien ; XS=yes : toujours la carte de soutien quand elle est proposée // SMART=1 : choix « optimisateur » (meilleur taux de victoire contre la prochaine vague) ; PL : niveau du joueur imposé
(async () => { const br = await chromium.launch(); const pg = await br.newPage(); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500);
 console.log(nf, cfg || 'actuel', JSON.stringify(await pg.evaluate(({ nf, n, cfg, Ls, SMART, PL, XS, CLS, RACE }) => { if (cfg) (0, eval)(cfg); const out = {}; nf = +nf;
  const tiers = Ls ? Ls.split(',').map(Number) : EXPT; console.warn = () => {};
  for (const L of tiers) { const xt = EXPT.indexOf(L), H = Array(EXPN + 1).fill(0); let XN = 0;
   for (let t = 0; t < +n; t++) { const sd = 5000 + t*7 + L; const T = Array.from({ length:nf }, (_, i) => expSeed(sd, ':xf' + i, () => expBlank('J' + i, RACE ? { race:RACE } : null, PL ? +PL : L))); let won = 0; const CL = CLS ? CLS.split(',') : null; if (CL) T.forEach((c, i) => xcApply(c, CL[i % CL.length]));
    const rnd2 = seeded(hash('p' + sd)); const rd = r => T.forEach((c, i) => { const of = expSeed(sd, ':xl' + r + ':' + i, () => { const L0 = expOffs(c, nf >= 2 ? nf : 0); return CL && r === 1 - expSt(nf) && CL[i % CL.length] !== '-' ? xcKeyIn(c, L0, nf >= 2 ? nf : 0) : L0; }); let of2 = of; if (XS === 'no') { const q = of.filter(o => o.t !== 'xs'); if (q.length) of2 = q; } else if (XS === 'yes') { const q = of.filter(o => o.t === 'xs'); if (q.length) of2 = q; } if (of2.length) expSeed(sd, ':xa' + r + ':' + i, () => expAp(c, SMART ? best(c, i, of2, r) : of2[Math.floor(rnd2()*of2.length)])); });
    const best = (c, i, of, r) => { const k = Math.max(1, r + 1), foes = Array.from({ length:nf }, (_, j) => expFoe0(sd, k, j, expFLv(xt, L, nf), expNc(k, xt, nf, CL))), sv = Math.random; let bo = of[0], bs = -1;
     for (const o of of) { const C = JSON.parse(JSON.stringify(c)); C.__xp = 1; try { expAp(C, o); } catch (_) { continue; } const TT = T.map((x, j) => j === i ? C : x); let w = 0; for (let q = 0; q < 8; q++) { Math.random = seeded(hash(sd + ':sm' + r + ':' + q)); try { w += simulateMelee(TT, foes).at(-1).win === 0 ? 1 : 0; } catch (_) {} } Math.random = sv; if (w > bs) { bs = w; bo = o; } }
     return bo; };
    if (CL) for (const h of [0, 1]) T.forEach((c, i) => { if (CL[i % CL.length] !== '-') return; const of = expSeed(sd, ':xwp' + h + ':' + i, () => expWOffs(c, h)); if (of.length) expSeed(sd, ':xwa' + h + ':' + i, () => expAp(c, SMART ? best(c, i, of, 0) : of[Math.floor(rnd2()*of.length)])); }); for (let r = 1 - expSt(nf); r <= 0; r++) rd(r); if (nf === 2) { const cb = expCombo(T); cb.c.forEach((id, i) => { if (id && SK[id] && !T[i].sk.includes(id)) T[i].sk.push(id); }); }
    for (let k = 1; k <= EXPN; k++) { const foes = Array.from({ length:nf }, (_, j) => expFoe0(sd, k, j, expFLv(xt, L, nf), expNc(k, xt, nf, CL))); Math.random = seeded(hash(sd + ':xm' + k)); if (simulateMelee(T, foes).at(-1).win !== 0) break; won = k; if (k < EXPN) rd(k); }
    H[won]++; XN += T.reduce((a, c) => a + ((c.xs || []).length), 0); }
   out[L] = { m:+(H.reduce((a, v, i) => a + v*i, 0)/n).toFixed(1), r:+(100*H[EXPN]/n).toFixed(0), xs:+(XN/n).toFixed(1) }; }
  return out; }, { nf, n, cfg, Ls, SMART, PL, XS, CLS, RACE })), 'erreurs', errs.slice(0, 3));
 await br.close(); })();
