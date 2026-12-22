// une main seule / deux armes / arme + bouclier / deux mains (rareté 2, armes niveau max), rivaux calibrés sur le cogneur nu
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(), errs = []; const pg = await br.newPage(); pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:__dirname + '/lib.js' });
 const LS = (process.env.LS || '10,30,60').split(',').map(Number), Q = +(process.env.Q || 2);
 const KEYS = process.env.KEYS ? process.env.KEYS.split(',') : null; const R = await pg.evaluate(([LS, Q, process_keys]) => { const sv = Math.random, o = [];
  const C = { 'épée seule':['epee'], 'épée+dague':['epee','dague'], 'épée+bouclier':['epee','bouclier'], 'espadon':['espadon'], 'hache+marteau':['hache','marteau'], 'fléau seul':['fleau'], 'fléau+bouclier':['fleau','bouclier'], 'hache 2M':['hallebarde'] };
  for (const L of LS) { const res = {};
   for (let v = 0; v < 12; v++) { Math.random = seeded(hash('wc' + L + v)); const b = __B.player(L, 'hasard'); b.sk = b.sk.filter(i => !isWpn(i) && i !== 'bouclier'); b.wq = {}; b.lv = {}; b.wp = {};
    const R = []; for (let i = 0; i < 6; i++) { Math.random = seeded(hash('wcr' + L + v + i)); R.push(calibrate(b, makeRival(L, 'humain'), 0.5)); }
    for (const [nm, ws] of Object.entries(C)) { if (process_keys && !process_keys.includes(nm)) continue; if (ws.some(w => !SK[w])) continue; const c = JSON.parse(JSON.stringify(b)); c.sk.push(...ws); c.wq = {}; c.lv = {}; c.wp = {}; for (const w of ws) if (w !== 'bouclier') { c.wq[w] = Q; c.lv[w] = 3; c.wp[w] = 3; } let w = 0, k = 0;
      for (const r of R) for (let j = 0; j < 10; j++) { Math.random = seeded(hash('s' + k++)); w += simulate(c, r).at(-1).win === 0 ? 1 : 0; } (res[nm] = res[nm] || []).push(w / k); } }
   o.push('niv ' + L + ' : ' + Object.entries(res).map(([k, a]) => k + ' ' + Math.round(100*a.reduce((x, y) => x + y, 0)/a.length) + '%').join(' · ')); }
  Math.random = sv; return o; }, [LS, Q, KEYS]);
 console.log(R.join('\n'), '\nerreurs', errs.slice(0, 3)); await br.close(); })();
