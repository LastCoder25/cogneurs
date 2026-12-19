// XP cumulée pour atteindre le niveau 3 des armes, par rareté et nombre de mains (niveau 40)
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(), errs = []; const pg = await br.newPage(); pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:__dirname + '/lib.js' });
 const R = await pg.evaluate(() => { Math.random = seeded(hash('wl')); const o = [];
  const b = __B.player(40, 'hasard'); for (const id of ['epee', 'espadon']) for (const q of [0, 1, 2, 3, 4]) { b.sk = b.sk.filter(i => !isWpn(i)).concat([id]); b.wq = { [id]:q }; b.lv = { [id]:1 }; b.wp = { [id]:0 }; let xp = 0; const d = [];
    for (let L = 1; L <= 3; L++) { b.lv[id] = L; xp += xpNeedU(b, id, L) || 0; b.lv[id] = L; d.push(Math.round(wDmg(b, id)*10)/10); }
    o.push(id + ' q' + q + ' XP~' + Math.round(xp) + ' dmg L1..3 ' + d.join(' → ')); }
  return o; });
 console.log(R.join('\n'), '\nerreurs', errs); await br.close(); })();
