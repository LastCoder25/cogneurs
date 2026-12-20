// Agilité et esquive : stats réelles des doubles de classe vs monstres de la Traversée (solo), probabilité d'esquive et de critique d'après la formule du moteur
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(), pg = await br.newPage(), errs = []; pg.on('pageerror', e => errs.push(String(e))); await pg.route(/^(?!file:)/, r => r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1200);
 const out = await pg.evaluate(() => { const R = {}; for (const L of [10, 25, 40, 60, 80]) { const row = {};
   for (const xc of ['tank:esq', 'tank:rempart', 'melee:brute', 'dist:archer', 'mage:baton', 'pois:venin']) { const c = expBlank('T', { race:'humain' }, L); try { trvXc(c, xc); } catch (_) {} const s = eff(c);
     const T = { c, sd:5, d:1, rk:1, xc, lv:1, hp:100 }; let foe; try { foe = trvFoe(T, 1, 3, 0, 'f'); } catch (_) { foe = null; } const fa = foe ? eff(foe).agi : null, fs = foe ? eff(foe).str : null;
     const dodge = foe ? Math.min(0.45, Math.max(0.01, 0.06 + (s.agi - fa)*0.025)) : null, dodgeFoe = foe ? Math.min(0.45, Math.max(0.01, 0.06 + (fa - s.agi)*0.025)) : null;
     row[xc] = { agi:s.agi, str:s.str, mag:s.mag, hp:s.hp, foeAgi:fa, foeStr:fs, esq:dodge && +dodge.toFixed(2), esqMonstre:dodgeFoe && +dodgeFoe.toFixed(2), crit:+(0.08 + critAg(s.agi)).toFixed(2) }; }
   R[L] = row; } return R; });
 console.log(JSON.stringify(out)); console.log(errs); await br.close(); })();
