const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const pg = await br.newPage();
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 console.log(await pg.evaluate(() => { window.__DEVP = 1; Math.random = seeded(hash('x')); const b = __B.player(50, 'hasard'); b.sk = b.sk.filter(k => !isPet(k)); b.sk.push('chien'); const r = calibrate(b, makeRival(50), 0.5);
  const c = JSON.parse(JSON.stringify(b)); c.sk.push('panthere'); const o = [];
  for (const f of [b, c]) { const cnt = {}; for (let k = 0; k < 40; k++) { Math.random = seeded(hash('k' + k)); for (const e of simulate(f, r)) if (e.k === 'pet' && e.a === 0) cnt[e.pid] = (cnt[e.pid] || 0) + 1; } o.push(f.sk.filter(isPet).join('+') + ' ' + JSON.stringify(cnt)); }
  return o.join('\n'); }));
 await br.close(); })();
