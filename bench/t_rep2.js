// remplacement par une arme à deux mains, toutes races : jamais plus de 2 mains, anciennes armes au râtelier
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(), errs = []; const pg = await br.newPage(); pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:__dirname + '/lib.js' });
 const R = await pg.evaluate(() => { const o = {};
  for (const race of ['humain','robot','squelette','orc','golem','elem']) { let two = 0, bad = 0, n = 0;
   for (let v = 0; v < 120; v++) { Math.random = seeded(hash('r2' + race + v)); window.__RACE = race; const b = __B.player(25, 'hasard');
    let ch = []; try { ch = levelChoices(b); } catch (e) { errs.push(race + e.message); continue; }
    for (const c of ch) if (c.t === 'sk' && c.rep && handsOf(c.id) === 2) { two++; const bb = JSON.parse(JSON.stringify(b)); let ex = null;
      if (handsUsed(bb) - handsOf(c.rep) + 2 > 2) ex = weaponsEq(bb).find(k => k !== c.rep);
      try { if (ex) wStash(bb, ex); apply(bb, c); if (handsUsed(bb) > 2) bad++; } catch (e) { errs.push(race + ' ' + e.message); } }
    n++; }
   o[race] = { n, two, bad }; }
  return o; });
 console.log(JSON.stringify(R), 'erreurs', errs.slice(0, 5)); await br.close(); })();
