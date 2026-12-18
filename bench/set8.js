// effet unique du set à 8 pièces : victoires avec / sans l'effet (même cogneur, rivaux calibrés à 50 % sans l'effet) ; args : niveau, style (bru|rem|omb|arc), vies, graine
const { chromium } = require('playwright');
const [,, L, sty, lives, seed] = process.argv;
(async () => { const br = await chromium.launch(); const pg = await br.newPage();
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 const res = await pg.evaluate(({ L, sty, lives, seed }) => { window.__DEVP = 1; const real = window.set8 || set8; let d = 0, n = 0, w0t = 0;
  const keys = Object.keys(GSLOT), sets = Object.keys(GSETS).filter(k => GSETS[k].sty === sty && GSETS[k].lv <= +L).sort((a, b) => GSETS[b].lv - GSETS[a].lv); if (!sets.length) return 'aucun set';
  for (let v = 0; v < +lives; v++) { Math.random = seeded(hash('p' + v + seed)); const b = __B.player(+L, 'hasard'); b.gear = b.gear || {}; for (const k of keys) { let it = b.gear[k] || gearMake(b, +L, 2); it.set = sets[0]; it.s = k.replace(/\d/, ''); b.gear[k] = it; }
   if (set8(b) !== sty) return 'set incomplet ' + JSON.stringify([gearSets(b), b.lvl, keys.map(k => [k, !!b.gear[k], b.gear[k] && b.gear[k].set])]);
   Math.random = seeded(hash('r' + seed + v)); const R = []; for (let i = 0; i < 6; i++) R.push(makeRival(+L, 'humain'));
   set8 = () => ''; const RC = R.map((r, i) => { Math.random = seeded(hash('c' + v + i)); return calibrate(b, r, 0.5); });
   const wr = () => { let w = 0, m = 0; for (const r of RC) for (let k = 0; k < 10; k++) { Math.random = seeded(hash('a' + m)); w += simulate(b, r).at(-1).win === 0 ? 1 : 0; m++; } return [w, m]; };
   const [w0, m] = wr(); set8 = real; const [w1] = wr(); d += w1 - w0; n += m; w0t += w0; }
  set8 = real; return { sans: +(100*w0t/n).toFixed(1), gain: +(100*d/n).toFixed(1), n }; }, { L, sty, lives, seed });
 console.log(L, sty, JSON.stringify(res)); await br.close(); })();
