// tournoi du jour (8) : taux de 1er tour et de champion. node tourwin.js VIES NIVEAUX PROFIL ; CFG="TURN.pw=2" pour une variante
const { chromium } = require('playwright');
const [,, lives = 8, Ls = '10,30,50,70,90', prof = 'hasard'] = process.argv;
(async () => { const br = await chromium.launch(); const pg = await br.newPage(); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 const out = await pg.evaluate(({ lives, Ls, prof, CFG }) => { if (CFG) (0, eval)(CFG); const res = {};
  const win = (a, c, s) => { Math.random = seeded(hash(s)); return simulate(a, c).at(-1).win === 0; };
  for (const L of Ls.split(',').map(Number)) { let n = 0, r1 = 0, ch = 0;
   for (let v = 0; v < +lives; v++) { Math.random = seeded(hash('tw' + v + L)); const b = __B.player(L, prof);
    for (let t = 0; t < 3; t++) { const F = tourField(b, 8, 'tw' + v + t); n++; const k = 'm' + v + L + t;
     if (!win(F[0], F[1], k + 'a')) continue; r1++;
     const w2 = win(F[2], F[3], k + 'b') ? F[2] : F[3]; if (!win(F[0], w2, k + 'c')) continue;
     const w3 = win(F[4], F[5], k + 'd') ? F[4] : F[5], w4 = win(F[6], F[7], k + 'e') ? F[6] : F[7], w5 = win(w3, w4, k + 'f') ? w3 : w4;
     if (win(F[0], w5, k + 'g')) ch++; } }
   res[L] = { r1: Math.round(100*r1/n), champ: Math.round(100*ch/n), n }; }
  return res; }, { lives, Ls, prof, CFG: process.env.CFG || '' });
 console.log(prof, JSON.stringify(out), JSON.stringify(errs.slice(0, 3))); await br.close(); })();
