// mêlée 5 contre 5 : durée (actions par combat) et gain d'une carte ajoutée à toute l'équipe A ; équipes « hasard » contre rivaux bruts du même niveau
const { chromium } = require('playwright');
const [,, Ls, n, ids = '', cfg = ''] = process.argv;
(async () => { const br = await chromium.launch(); const pg = await br.newPage(); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 const res = await pg.evaluate(({ Ls, n, ids, cfg }) => { window.__DEVP = 1; if (cfg) (0, eval)(cfg); const out = {};
  for (const L of Ls.split(',').map(Number)) { const o = { base:0, act:0 }; const I = ids ? ids.split(',') : []; for (const id of I) o[id] = 0;
   for (let t = 0; t < +n; t++) { Math.random = seeded(hash('t' + t + L)); const A = [], B = []; for (let i = 0; i < 5; i++) { A.push(__B.player(L, 'hasard')); B.push(makeRival(L, 'humain')); }
    const run = TA => { let w = 0, a = 0; for (let k = 0; k < 6; k++) { Math.random = seeded(hash('m' + k + t)); const ev = simulateMelee(TA, B); if (ev.at(-1).win === 0) w++; a += ev.filter(e => e.a != null && e.k !== 'combo' && e.k !== 'pet').length; } return [w/6, a/6]; };
    const [w0, a0] = run(A); o.base += w0; o.act += a0;
    for (const id of I) { const A2 = A.map(b => { const c = JSON.parse(JSON.stringify(b)); c.sk = c.sk.filter(k => k !== id && (SK[k]||{}).alias !== id); c.sk.push(id); return c; }); o[id] += run(A2)[0] - w0; } }
   out[L] = { victoires:+(100*o.base/n).toFixed(1), actions_par_combat:+(o.act/n).toFixed(1) }; for (const id of I) out[L][id] = +(100*o[id]/n).toFixed(1); }
  return out; }, { Ls, n, ids, cfg });
 console.log(cfg || 'actuel', JSON.stringify(res), errs.slice(0, 3)); await br.close(); })();
