const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const pg = await br.newPage();
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 console.log(await pg.evaluate((CFG) => { window.__DEVP = 1; window.__CHE = 3; if (CFG) (0, eval)(CFG); const SPK = new Set(['fire','ice','bolt','bomb','tornado','meteor','shadow','timestop','toxic','spell','cast']); const o = [];
  for (const L of [30, 50, 90]) for (const prof of (window.__PROFS || ['sorts', 'armes', 'hasard'])) { Math.random = seeded(hash('act' + L + prof)); const T = { mg:0, mn:0, wd:0, wn:0, tm:0 };
   for (let v = 0; v < 12; v++) { const b = __B.player(L, prof); const r = calibrate(b, makeRival(L), 0.5); T.tm += r.tpm || 0;
    for (let k = 0; k < 8; k++) for (const e of simulate(b, r)) { if (e.a !== 0 || e.k === 'pet') continue; const h = e.h || (e.hits && e.hits[0]); const d = (e.hits ? e.hits.reduce((x, y) => x + (y.dmg || 0), 0) : 0) || (h && h.dmg) || e.dmg || 0;
     if (e.sp || SPK.has(e.k)) { T.mg += d; T.mn++; } else if (['melee', 'wt', 'smash', 'shadow', 'steal'].includes(e.k)) { T.wd += d; T.wn++; } } }
   o.push(`niv ${L} ${prof}: action magique ${(T.mg/Math.max(1, T.mn)).toFixed(0)} (n ${T.mn}) · action martiale ${(T.wd/Math.max(1, T.wn)).toFixed(0)} (n ${T.wn})`); }
  return o.join('\n'); }, process.argv[2] || ''));
 await br.close(); })();
