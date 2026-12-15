const { chromium } = require('playwright');
const process_env_js_v = process.argv[2] || ''; (async () => { const br = await chromium.launch(); const pg = await br.newPage();
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 console.log(await pg.evaluate((process_env_js) => { window.__DEVP = 1; if (process_env_js) (0, eval)(process_env_js); const o = [];
  for (const L of [10, 30, 50, 70, 90]) { let acts = 0, n = 0, hpf = 0, dm = 0, nh = 0, hpr = 0; const D = [[], []]; Math.random = seeded(hash('len' + L));
   for (let v = 0; v < 12; v++) { const b = __B.player(L, 'hasard'); const r = calibrate(b, makeRival(L), 0.5);
    for (let k = 0; k < 6; k++) { const ev = simulate(b, r); acts += ev.filter(e => e.a === 0 || e.a === 1).length; n++; for (const e of ev) { const h = e.h || (e.hits && e.hits[0]); const x = h && h.dmg ? h.dmg : (e.dmg && e.a != null ? e.dmg : 0); if (x) { dm += x; nh++; D[e.a].push(x); } } }
    hpf += eff(b).hp; hpr += eff(r).hp; }
   const med = a => a.sort((x, y) => x - y)[a.length >> 1];
   o.push(`niv ${L}: actions/combat ${(acts/n).toFixed(1)}, dégâts moyens par action ${(dm/nh).toFixed(0)}, PV joueur ${(hpf/12).toFixed(0)} PV rival ${(hpr/12).toFixed(0)} · médiane joueur ${med(D[0])} rival ${med(D[1])} · coups médians pour tuer le joueur ${(hpf/12/med(D[1])).toFixed(1)}, le rival ${(hpr/12/med(D[0])).toFixed(1)}`); }
  return o.join('\n'); }, process_env_js_v));
 await br.close(); })();
