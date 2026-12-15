const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const pg = await br.newPage();
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 console.log(await pg.evaluate(() => { window.__DEVP = 1; const o = [];
  for (const L of [30, 50, 90]) { Math.random = seeded(hash('pd' + L)); let pacts = 0, rspd = 0, mspd = 0, tot = 0, pet = 0, pa = 0, n = 0, dead = 0, deadAt = 0, len = 0, tgtPet = 0, hitsOnMe = 0, pd = [], ph = [];
   for (let v = 0; v < 10; v++) { const b = __B.player(L, 'hasard'); b.sk = b.sk.filter(k => !isPet(k)); const r0 = calibrate(b, makeRival(L), 0.5); b.sk.push('panthere'); const ps = petStats(b, 'panthere'); rspd += eff(r0).spd; mspd += eff(b).spd; window.__ps = ps.spd; pd.push(ps.dmg); ph.push(ps.hp);
    for (let k = 0; k < 8; k++) { const ev = simulate(b, r0); n++; let last = null; pacts += ev.filter(e => e.a === 0 && e.k !== 'pet').length; len += ev.length; const di = ev.findIndex(e => e.php && e.php[0] && e.php[0][0] === 0); if (di >= 0) { dead++; deadAt += di/ev.length; }
     for (const e of ev) { if (e.k === 'pet' && e.a === 0) { pa++; if (e.h && e.h.dmg) pet += e.h.dmg; } const h = e.h || (e.hits && e.hits[0]); const dmg = (h && h.dmg) || e.dmg || 0; if (e.a === 0) tot += dmg; if (e.a === 1 && e.k !== 'pet') { if (e.tp != null || e.pt != null || (e.hits && e.hits.some(x => x.pet != null))) tgtPet++; hitsOnMe++; } } } }
   o.push(`niv ${L}: loup ${Math.round(pd.reduce((a,b)=>a+b)/pd.length)} dégâts, ${Math.round(ph.reduce((a,b)=>a+b)/ph.length)} PV ; attaques du loup/combat ${(pa/n).toFixed(1)} ; part des dégâts du joueur faite par le loup ${(100*pet/Math.max(1,tot)).toFixed(0)} % ; loup mort dans ${(100*dead/n).toFixed(0)} % des combats, à ${(100*deadAt/Math.max(1,dead)).toFixed(0)} % du combat ; événements/combat ${(len/n).toFixed(1)} ; actions du joueur ${(pacts/n).toFixed(1)} ; vitesse joueur ${(mspd/10).toFixed(0)} rival ${(rspd/10).toFixed(0)} loup ${window.__ps}`); }
  return o.join('\n'); }));
 await br.close(); })();
