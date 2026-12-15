const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const pg = await br.newPage();
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 console.log(await pg.evaluate(() => { window.__DEVP = 1; const o = []; for (const L of [30, 90]) { const p = __B.player(L, 'hasard'), r = makeRival(L, 'humain');
   for (const [n, b] of [['joueur', p], ['rival', r]]) { const e = eff(b); o.push(`${L} ${n} hp${e.hp} str${e.str} agi${e.agi} spd${e.spd} mag${e.mag} cartes${b.sk.length} rk${Object.keys(b.rk||{}).length} gear${Object.keys(b.gear||{}).length} reinc${b.reinc||0} ${b.sk.slice(0,40).join(',')}`); } } return o.join('\n'); }));
 await br.close(); })();
