const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const pg = await br.newPage(); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.evaluate(() => { ovEl.hidden = true; });
 await pg.addScriptTag({ path: __dirname + '/lib.js' });
 console.log(await pg.evaluate(() => { Math.random = seeded(hash('acc')); const b = __B.player(40, 'hasard'); const n0 = b.sk.length; let got = 0, errs = []; const dk = DUN[0];
  for (let i = 0; i < 25; i++) { try { const taken = new Set(); const o = dunDrawG(b, 6, taken, shuf(DUNCAT.slice())); if (o.t === 'sk') { o.dunNew = 1; apply(b, o); if (SK[o.id] && DUNCAT.includes(SK[o.id].dun)) { b.dunC = Object.assign({}, b.dunC); b.dunC[SK[o.id].dun] = o.id; } got++; } } catch (e) { errs.push(String(e)); } }
  const dn = b.sk.filter(k => SK[k] && DUNCAT.includes(SK[k].dun)); let sim = ''; try { const r = __B.player(40, 'hasard'); const R = simulate(b, r, 1); sim = 'sim ok'; } catch (e) { sim = 'SIM ' + e.message; }
  return JSON.stringify({ n0, now: b.sk.length, got, dun: dn.length, bonus: dunBonus(b).size, errs: errs.slice(0, 2), sim }); }));
 console.log(errs); await br.close(); })();
