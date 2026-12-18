const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const pg = await br.newPage(); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.evaluate(() => { ovEl.hidden = true; });
 await pg.addScriptTag({ path: __dirname + '/lib.js' });
 console.log(await pg.evaluate(() => { const out = {}; for (const L of [8, 12, 20, 30, 50]) { const T = { sq: [0,0,0,0,0], pa: [0,0,0,0,0], wq: [0,0,0,0,0], sk: [0,0,0,0,0] };
  for (let t = 0; t < 60; t++) { Math.random = seeded(hash('r' + L + t)); const b = __B.player(L, 'hasard'); for (let l = 0; l < 6; l++) for (const o of levelChoices(b)) { let q = null, k = o.t; if (o.t === 'sq' || o.t === 'wq') q = o.q; else if (o.t === 'pa') q = rarOf(o.id); else if (o.t === 'sk' && o.q != null) q = o.q; if (q != null && T[k]) T[k][q]++; } }
  out[L] = JSON.stringify(T); } return JSON.stringify(out, null, 1); }));
 console.log(errs); await br.close(); })();
