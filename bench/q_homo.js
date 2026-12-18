const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const pg = await br.newPage(); const errs = []; pg.on('console', m => m.text().startsWith('H ') && console.log(m.text())); pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.evaluate(() => { ovEl.hidden = true; });
 await pg.addScriptTag({ path: __dirname + '/lib.js' });
 console.log(await pg.evaluate(() => { let bad = 0, tot = 0; const races = ['humain', 'robot', 'squelette', 'orc', 'golem', 'elem'];
  for (const R of races) for (let t = 0; t < 12; t++) { Math.random = seeded(hash('h' + R + t)); const b = __B.player(10 + t * 6, 'hasard'); for (let l = 0; l < 8; l++) { let offs = []; try { offs = levelChoices(b); } catch (e) { return 'ERR ' + e.message; } for (const o of offs) { const id = o.id || o.sk || o.k || (o.c && o.c.id); if (!id || !SK[id]) continue; tot++; if (b.sk.some(k => k !== id && SK[k] && SK[k].n === SK[id].n && SK[k].k === SK[id].k)) { bad++; console.log('H', o.t, id, o.rep, SK[id].n, SK[id].k); } } } }
  return (window.__l=[]) && JSON.stringify(Object.keys(levelChoices(__B.player(20,'hasard'))[0]||{}))+' offres ' + tot + ' homonymes ' + bad; }));
 console.log(errs); await br.close(); })();
