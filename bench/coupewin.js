// Coupe à N (16/32/64) : champion du cogneur « hasard ». node coupewin.js VIES NIVEAUX N
const { chromium } = require('playwright');
const [,, lives = 8, Ls = '10,30,60', N = 16] = process.argv;
(async () => { const br = await chromium.launch(); const pg = await br.newPage(); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 const out = await pg.evaluate(({ lives, Ls, N, CFG }) => { if (CFG) (0, eval)(CFG); const res = {};
  const win = (a, c, s) => { Math.random = seeded(hash(s)); return simulate(a, c).at(-1).win === 0; };
  for (const L of Ls.split(',').map(Number)) { let n = 0, r1 = 0, ch = 0;
   for (let v = 0; v < +lives; v++) { Math.random = seeded(hash('cp' + v + L)); const b = __B.player(L, 'hasard');
    for (let t = 0; t < 2; t++) { let F = tourField(b, +N, 'cp' + v + t); n++; let rd = 0, alive = true;
     while (F.length > 1) { const nx = []; for (let i = 0; i < F.length; i += 2) { const k = 'c' + v + L + t + rd + i; const w = win(F[i], F[i + 1], k) ? F[i] : F[i + 1]; if (i === 0 && w !== F[0]) alive = false; nx.push(w); } if (!alive) break; if (rd === 0) r1++; F = nx; rd++; }
     if (alive) ch++; } }
   res[L] = { r1: Math.round(100*r1/n), champ: Math.round(100*ch/n), n }; }
  return res; }, { lives, Ls, N, CFG: process.env.CFG || '' });
 console.log('coupe', N, JSON.stringify(out), JSON.stringify(errs.slice(0, 3))); await br.close(); })();
