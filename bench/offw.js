// offres d'armes : fréquence selon les mains occupées (niveau 20/40), humain
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(), errs = []; const pg = await br.newPage(); pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:__dirname + '/lib.js' });
 const R = await pg.evaluate(() => { const o = [];
  const cases = { 'épée seule':['epee'], 'épée+bouclier':['epee','bouclier'], 'épée+dague':['epee','dague'], 'espadon':['espadon'] };
  for (const L of [10, 20, 40]) for (const [nm, ws] of Object.entries(cases)) { let n = 0, nw = 0, nw1 = 0, nw2 = 0, nsh = 0, nq = 0, tot = 0, rep = 0;
   for (let v = 0; v < 150; v++) { Math.random = seeded(hash('ow' + L + nm + v)); const b = __B.player(L, 'hasard'); b.sk = b.sk.filter(i => !isWpn(i) && i !== 'bouclier').concat(ws); b.wq = {}; for (const w of ws) b.wq[w] = 1;
    let ch = []; try { ch = levelChoices(b); } catch (e) { errs.push(e.message); }
    n++; for (const c of ch) { tot++; if (c.t === 'sk' && isWpn(c.id) && !b.sk.includes(c.id)) { nw++; if (handsOf(c.id) === 1) nw1++; else nw2++; if (c.id === 'bouclier' || /bouclier/.test(c.id)) nsh++; if (c.rep) rep++; } else if (c.t === 'wq') nq++; } }
   o.push('niv ' + L + ' ' + nm + ' : cartes d’arme NOUVELLE par offre ' + (nw/n).toFixed(2) + ' (1 main ' + (nw1/n).toFixed(2) + ', 2 mains ' + (nw2/n).toFixed(2) + ', bouclier ' + (nsh/n).toFixed(2) + ') · amélioration de rareté ' + (nq/n).toFixed(2)); }
  return o; });
 console.log(R.join('\n'), '\nerreurs', errs.slice(0, 3)); await br.close(); })();
