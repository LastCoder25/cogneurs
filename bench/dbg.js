const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const pg = await br.newPage();
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 console.log(await pg.evaluate(() => { window.__DEVP = 1; (0, eval)('PSH.d.splice(0,5,2,2,2,2,2)'); Math.random = seeded(hash('x')); const b = __B.player(50, 'hasard'); b.sk = b.sk.filter(k => !isPet(k)); const r = calibrate(b, makeRival(50), 0.5);
  const c = JSON.parse(JSON.stringify(b)); c.sk.push('panthere'); const o = [JSON.stringify(petStats(c, 'panthere'))];
  for (const f of [b, c]) { let w = 0, pe = 0, pd = 0; for (let k = 0; k < 40; k++) { Math.random = seeded(hash('k' + k)); const ev = simulate(f, r); w += ev.at(-1).win === 0; for (const e of ev) if (e.k === 'pet' && e.a === 0) { pe++; pd += (e.h && e.h.dmg) || 0; } } o.push(`win ${w}/40 petActs ${pe} petDmg ${pd}`); }
  return o.join('\n'); }));
 await br.close(); })();
