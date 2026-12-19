// petite panoplie à 4 pièces : victoires sans panoplie / bonus seul (effet coupé) / bonus + pouvoir unique ; args : niveau, style, vies, graine, race
const { chromium } = require('playwright');
const [,, L, sty, lives, seed, race] = process.argv;
(async () => { const br = await chromium.launch(); const pg = await br.newPage(); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 const res = await pg.evaluate(({ L, sty, lives, seed, race, PROFV }) => { window.__DEVP = 1; window.__PROF = PROFV; if (race) window.__RACE = race; const real = set4; const set = Object.keys(GSETS).find(k => GSETS[k].max === 4 && (k === sty || GSETS[k].sty === sty)); const S = GSETS[set]; let n = 0, a = 0, c = 0, d = 0;
  for (let v = 0; v < +lives; v++) { Math.random = seeded(hash('p' + v + seed)); const b = __B.player(+L, window.__PROF || 'hasard'); b.gear = {}; const slots = ['head', 'chest', 'legs', 'feet', 'arms', 'neck', 'ring1', 'ring2'];
   for (const k of slots) { const it = gearMake(b, +L, 2); it.s = k.replace(/\d/, ''); gearFill(it, b); b.gear[k] = it; }
   const mkset = () => { for (const t of S.types) { const k = t === 'ring' ? 'ring1' : t; const it = b.gear[k]; it.set = set; it.q = GSET; it.f = S.f; it.l = Math.max(5, +L); } };
   Math.random = seeded(hash('r' + seed + v)); const R = []; for (let i = 0; i < 6; i++) R.push(makeRival(+L, 'humain'));
   const RC = R.map((r, i) => { Math.random = seeded(hash('c' + v + i)); return calibrate(b, r, 0.5); });
   const wr = () => { let w = 0, m = 0; for (const r of RC) for (let k = 0; k < 10; k++) { Math.random = seeded(hash('a' + m)); w += simulate(b, r).at(-1).win === 0 ? 1 : 0; m++; } return [w, m]; };
   const [w0, m] = wr(); mkset(); set4 = () => ''; const [w1] = wr(); set4 = real; if (set4(b) !== set) return 'set incomplet ' + set4(b); const [w2] = wr(); a += w0; c += w1; d += w2; n += m; }
  set4 = real; return { sans: +(100*a/n).toFixed(1), bonus: +(100*(c - a)/n).toFixed(1), pouvoir: +(100*(d - c)/n).toFixed(1), n }; }, { L, sty, lives, seed, race, PROFV:process.env.PROF || 'hasard' });
 console.log(L, sty, race || 'humain', JSON.stringify(res), 'err', errs.length); await br.close(); })();
