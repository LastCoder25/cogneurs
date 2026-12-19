// réussite au Grand donjon au niveau requis : node dunwin.js VIES NIVEAUX_DONJON(ex 1,4,7,10) PROFIL
const { chromium } = require('playwright');
const [,, lives = 8, Ls = '1,3,5,7,10', prof = 'hasard'] = process.argv;
(async () => { const br = await chromium.launch(); const pg = await br.newPage(); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 const out = await pg.evaluate(({ lives, Ls, prof, CFG }) => { if (CFG) (0, eval)(CFG); const dk = DUN[0], res = {};
  for (const L of Ls.split(',').map(Number)) { const need = dunReq(dk, L); let ok = 0, n = 0, rooms = 0;
   for (let v = 0; v < +lives; v++) { Math.random = seeded(hash('dw' + v + L)); const b = __B.player(need, prof); const foes = dunFoes(dk, b, L); const mx = maxHp(b);
    for (let t = 0; t < 4; t++) { Math.random = seeded(hash('dx' + v + L + t)); let hp = mx, uc = 0, good = true, r = 0;
     for (const f of foes) { const e = simulate(Object.assign({}, b, { hpNow:hp, ucNow:uc }), f).at(-1); if (e.win !== 0) { good = false; break; } r++; uc = e.uc && e.uc[0] > 0 ? e.uc[0] : 0; hp = Math.max(1, Math.min(mx, Math.round(e.hp[0] + DUNP.reg*mx))); }
     n++; if (good) ok++; rooms += r / foes.length; } }
   res[L] = { need, pct: Math.round(100*ok/n), rooms: Math.round(100*rooms/n) }; }
  return res; }, { lives, Ls, prof, CFG: process.env.CFG || '' });
 console.log(prof, JSON.stringify(out), JSON.stringify(errs.slice(0, 3))); await br.close(); })();
