// 3 familiers au plus en expédition / Traversée : un 4e en remplace un, au choix (aucun réseau)
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(), out = process.argv[2], errs = [];
 for (const W of [326, 390]) { const pg = await br.newPage({ viewport:{ width:W, height:800 }, deviceScaleFactor:2 }); pg.on('pageerror', e => errs.push(String(e)));
  await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:__dirname + '/lib.js' });
  const P = await pg.evaluate(() => { Math.random = seeded(hash('xp')); const b = __B.player(20, 'hasard'); b.name = 'Brakka'; b.rivals = [makeRival(20, 'humain')]; st.roster = [b]; try { closeOv(); } catch (_) {} refresh();
   const pets = Object.keys(SK).filter(k => isPet(k) && !SK[k].race && !k.includes('_')).slice(0, 5); const c = expBlank('Brakka', b.look, 20); c.sk.push(...pets.slice(0, 3));
   window.__c = c; window.__pets = pets; st.trv = { c, nm:'Brakka', ev:null, rel:[], ec:0, hp:100, lv:3, d:0 };
   window.__done = null; trvPickCard('Test', 'sous-titre', o => { window.__done = o ? o.id : 'none'; }, true, [{ t:'sk', id:pets[3] }, { t:'sk', id:pets[4] }]); return pets; });
  await pg.waitForTimeout(300); await pg.click('[data-tro="0"]'); await pg.waitForTimeout(300); await pg.evaluate(() => document.querySelector('.xpc').scrollIntoView({ block:'start' })); await pg.waitForTimeout(200); await pg.screenshot({ path:out + '/xpet_ask_' + W + '.png' });
  const nb = await pg.locator('.petpick [data-po]').count(); await pg.click('.petpick button:last-child'); await pg.waitForTimeout(200);
  const a = await pg.evaluate(() => [window.__done, petsOf(__c).join(',')]);
  await pg.click('[data-tro="0"]'); await pg.waitForTimeout(300); await pg.click(`.petpick [data-po="${P[1]}"]`); await pg.waitForTimeout(300);
  const b = await pg.evaluate(() => [window.__done, petsOf(__c).join(',')]);
  const c = await pg.evaluate(() => { const c = expBlank('X', null, 20); c.sk.push(...__pets.slice(0, 3)); expAp(c, { t:'sk', id:__pets[4] }, null); const d = expBlank('Y', null, 20); d.sk.push(...__pets.slice(0, 3)); expAp(d, { t:'sk', id:__pets[4] }, __pets[2]); return [petsOf(c).join(','), petsOf(d).join(',')]; });
  console.log(W, JSON.stringify({ pets:P, boutons:nb, annule:a, remplace:b, auto:c })); await pg.close(); }
 console.log('erreurs', errs.slice(0, 5)); await br.close(); })();
