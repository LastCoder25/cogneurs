// Expédition solo : captures EN COMBAT (vagues 2 à 5) pour vérifier que les armes / familiers choisis se voient et le cadrage de l'arène. Aucun réseau.
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(), out = process.argv[2], W = +(process.argv[3] || 390), H = +(process.argv[4] || 780), errs = [];
 const pg = await br.newPage({ viewport:{ width:W, height:H } }); pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:__dirname + '/lib.js' });
 await pg.evaluate(() => { Math.random = seeded(hash('xv')); const b = __B.player(40, 'hasard'); b.name = 'Brakka'; b.fights = 10; b.rivals = [makeRival(40, 'humain')]; st.roster.push(b); try { closeOv(); } catch (_) {} busy = false; st.expR = { 0:10, 1:10, 2:10, 't3:0':10, 't3:1':10, 't3:2':10, 't5:0':10, 't5:1':10, 't5:2':10 }; cur = 0; });
 await pg.waitForTimeout(500); await pg.evaluate(() => { DUNOPEN.add('xsolo'); openHome('donjons'); }); await pg.waitForTimeout(400);
 await pg.click('#xsbot'); await pg.waitForTimeout(300); if (await pg.$('.lpc.on')) await pg.click('.lpc.on'); await pg.waitForTimeout(300); await pg.click('.xtc[data-xt="3"]');
 let wave = 0, shot = 0;
 for (let t = 0; t < 2400 && wave < 6; t++) { await pg.waitForTimeout(250); const s = await pg.evaluate(() => ({ c:!!document.querySelector('[data-xp]'), e:!!document.querySelector('#xpok'), cr:!!crowd }));
  if (s.e) break;
  if (s.c) { await pg.waitForTimeout(200); await pg.evaluate(() => { const c = [...document.querySelectorAll('[data-xp]')]; const p = c.find(x => /Arme|Familier|🗡️|🐾/.test(x.innerText)) || c[0]; p.click(); }); wave++; shot = 0; continue; }
  if (s.cr && wave >= 2 && shot < 1) { await pg.waitForTimeout(process.env.DUO ? 4500 : 2600); shot++; await pg.screenshot({ path:out + `/xv_${W}x${H}_${wave}.png` });
   console.log(wave, JSON.stringify(await pg.evaluate(() => crowd.map(x => [x.f.name, x.weapon, x.weapon2, (x.pets || []).length, x.f.sk.filter(isPet).length, Math.round(x.x), (+x.k).toFixed(2)])))); } }
 console.log('erreurs', errs.slice(0, 5), 'LW', await pg.evaluate(() => [LW, LH])); await br.close(); })();
