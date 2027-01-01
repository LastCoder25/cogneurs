// gain de victoires de chaque effet unique de pièce (2 pièces légendaires portant l'effet à 70 % de la plage), niv. L, vies, profil
const { chromium } = require('playwright'); const [,, L = '30', lives = '10', prof = 'armes2'] = process.argv;
(async () => { const br = await chromium.launch(), pg = await br.newPage(), er = []; pg.on('pageerror', e => er.push(String(e))); await pg.route(/^(?!file:)/, r => r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:__dirname + '/lib.js' });
 const res = await pg.evaluate(({ L, lives, prof }) => { window.__DEVP = 1; const out = {}; Math.random = seeded(hash('rv')); const R = []; for (let i = 0; i < 6; i++) R.push(makeRival(+L, 'humain'));
  const ks = Object.keys(GSLOT), t = Math.min(1, (+L - 1)/99);
  for (const k of ['none', ...Object.keys(FXE).filter(x => FXE[x] && FXE[x].m)]) { let w = 0, n = 0;
   for (let v = 0; v < +lives; v++) { Math.random = seeded(hash('g' + v)); const g = __B.player(+L, prof);
    const c = Object.assign(Object.create(Object.getPrototypeOf(g)), g); c.gear = Object.assign({}, g.gear || {});
    if (k !== 'none') { const E = FXE[k], lo = (E.a[0] + (E.b[0] - E.a[0])*t)*1.25, hi = (E.a[1] + (E.b[1] - E.a[1])*t)*1.25, val = lo + 0.7*(hi - lo);
     for (const sl of ks.slice(0, 2)) { const it = Object.assign({}, c.gear[sl] || { s:gtype(sl), f:'rem', q:4, l:+L, g:{ hp:3 }, fx:1, id:'z' + sl }); it.fxe = { k, v:val, lo, hi }; c.gear[sl] = it; } }
    else for (const sl of ks.slice(0, 2)) if (c.gear[sl]) { c.gear[sl] = Object.assign({}, c.gear[sl]); delete c.gear[sl].fxe; }
    for (const rv of R) for (let j = 0; j < 4; j++) { Math.random = seeded(hash('d' + n++)); w += simulate(c, rv).at(-1).win === 0 ? 1 : 0; } }
   out[k] = +(100*w/n).toFixed(1); } return out; }, { L, lives, prof });
 console.log('niv', L, prof, JSON.stringify(res), er); await br.close(); })();
