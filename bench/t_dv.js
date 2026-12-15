const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const pg = await br.newPage(); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 console.log(await pg.evaluate(() => { window.__DEVP = 1; Math.random = seeded(hash('dv')); const b = __B.player(90, 'hasard'); if (!b.sk.includes('feu')) b.sk.push('feu'); const w = weaponsEq(b).find(k => SK[k].dmg) || 'epee', sp = 'feu'; if (!b.sk.includes(w)) b.sk.push(w);
  const o = ['ttkDiv ' + ttkDiv(90).toFixed(2), 'arme ' + w + ' ' + JSON.stringify(skCalc(b, w).slice(0, 3)), 'sort ' + sp + ' ' + JSON.stringify(skCalc(b, sp).slice(0, 3))];
  const r = makeRival(90); let s = 0, n = 0; for (let k = 0; k < 30; k++) for (const e of simulate(b, r)) if (e.a === 0 && e.hits) for (const h of e.hits) if (h.r === 'hit' && !h.crit) { s += h.dmg; n++; }
  o.push('coup moyen en combat (sans crit) ' + (s/n).toFixed(0) + ' n' + n); let fs2 = 0, fn = 0; for (let k = 0; k < 60; k++) for (const e of simulate(b, r)) if (e.a === 0 && e.k === 'fire' && !e.sp) { fs2 += e.dmg; fn++; } o.push('boule de feu en combat ' + (fs2/Math.max(1,fn)).toFixed(0) + ' n' + fn); return o.join('\n'); }), errs);
 await br.close(); })();
