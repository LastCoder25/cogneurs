// poids de l'équipement : stats et ⚡ d'un cogneur « hasard » nu vs équipé de 8 pièces (rareté q, niveau d'objet = niveau). cfg = JS exécuté avant.
const { chromium } = require('playwright'); const [,, Ls = '10,20,40,60,90', N = '6', cfg = ''] = process.argv;
(async () => { const br = await chromium.launch(); const pg = await br.newPage(); await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:__dirname + '/lib.js' });
 console.log(cfg || 'actuel', JSON.stringify(await pg.evaluate(({ Ls, N, cfg }) => { window.__DEVP = 1; if (cfg) (0, eval)(cfg); const out = {};
  for (const L of Ls.split(',').map(Number)) { const row = {}; for (const q of [0, 2, 4]) { let sp = 0, sn = 0, st0 = {}, st1 = {};
    for (let t = 0; t < +N; t++) { Math.random = seeded(hash('gw' + t + L)); const b = __B.player(L, 'hasard'); b.gear = {}; const e0 = eff(b), p0 = power(b);
     for (const s of Object.keys(GSLOT)) { const it = gearMake(b, L, Math.min(q, L < 6 ? 2 : L < 12 ? 3 : 4)); it.s = s.startsWith('ring') ? 'ring' : s; it.g = null; gearFill(it, b); b.gear[s] = it; }
     delete b.pwS; POT.clear && POT.clear(); const e1 = eff(b), p1 = power(b); sp += p1/p0 - 1; for (const k of ['hp', 'str', 'mag']) { st0[k] = (st0[k] || 0) + e0[k]/N; st1[k] = (st1[k] || 0) + e1[k]/N; } }
    row['q' + q] = { pw:Math.round(sp/N*100) + '%', str:Math.round(st0.str) + '→' + Math.round(st1.str), hp:Math.round(st0.hp) + '→' + Math.round(st1.hp), mag:Math.round(st0.mag) + '→' + Math.round(st1.mag) }; }
   out[L] = row; } return out; }, { Ls, N, cfg }), null, 0)); await br.close(); })();
