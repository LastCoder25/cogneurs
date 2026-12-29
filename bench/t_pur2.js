const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const pg = await br.newPage();
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 console.log(JSON.stringify(await pg.evaluate(() => { window.__DEVP = 1; WTX.m = 6; const isSp = id => SPELL1.includes(id); let acts = { wt:0, melee:0, sp:0, other:0, n:0, mageActs:0, ttk:[], gHpEnd:0 };
  for (let v = 0; v < 10; v++) { Math.random = seeded(hash('m' + v)); const m = __B.player(30, 'sorts2'); Math.random = seeded(hash('g' + v)); const g = __B.player(30, 'armes2'); const c = Object.assign(Object.create(Object.getPrototypeOf(g)), g); c.sk = g.sk.filter(x => !isSp(x)); if (g.sa) c.sa = g.sa.filter(x => !isSp(x));
   for (let t = 0; t < 10; t++) { Math.random = seeded(hash('d' + v + t)); const ev = simulate(m, c); acts.n++; for (const e of ev) { if ((e.a ?? -1) === 1) { if (e.k === 'wt') acts.wt++; else if (e.k === 'melee') acts.melee++; else if (['bolt','bomb','sp','fusd','spell'].includes(e.k) || e.s) acts.sp++; else acts.other++; } else if ((e.a ?? -1) === 0) acts.mageActs++; } acts.ttk.push(ev.length); } }
  acts.ttk = Math.round(acts.ttk.reduce((a, b) => a + b, 0)/acts.ttk.length); return acts; })));
 await br.close(); })();
