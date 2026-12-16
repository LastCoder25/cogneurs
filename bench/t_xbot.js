// Expédition à deux avec l'ami de test (🤖) ; et solo : parcours complet (2 cogneurs à soi, puis compagnon), jetons débités, éclats ×0,5, captures. Aucun réseau.
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(), out = process.argv[2], errs = [];
 for (const W of [326, 390]) { const pg = await br.newPage({ viewport:{ width:W, height:780 } }); pg.on('pageerror', e => errs.push(String(e)));
  await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:__dirname + '/lib.js' });
  await pg.evaluate(() => { Math.random = seeded(hash('xs')); for (const [L, n] of [[30, 'Brakka'], [25, 'Ysolde']]) { const b = __B.player(L, 'hasard'); b.name = n; b.fights = 10; b.rivals = [makeRival(L, 'humain')]; st.roster.push(b); } try { closeOv(); } catch (_) {} busy = false; cur = 0; refresh(); baseSpeed = 40; apSkipAll = true; LIVEV.s = 30; LBOT.d = [600, 300]; });
  await pg.waitForTimeout(800); console.log(await pg.evaluate(() => { DUNOPEN.add('xsolo'); openHome('donjons'); return [ovEl.hidden, homeView, !!document.querySelector('#xsgo')]; })); await pg.waitForTimeout(400); await pg.evaluate(() => document.querySelector('[data-dk="xsolo"]').scrollIntoView({ block:'center' })); await pg.screenshot({ path:out + '/xs_box_' + W + '.png' });
  for (const run of [0]) { const BTN = run === 0 ? '#xsbot' : '#xsgo';
   await pg.click(BTN); await pg.waitForTimeout(300); if (W === 326 || run === 0) await pg.screenshot({ path:out + `/xs_p1_${W}_${run}.png` });
   await pg.click('.lpc.on'); await pg.waitForTimeout(300); await pg.screenshot({ path:out + `/xs_tier_${W}_${run}.png` });
   await pg.click('.xtc[data-xt="3"]'); await pg.waitForSelector('#xcgo'); if (W === 326) await pg.screenshot({ path:out + `/xs_cls_${W}.png` }); await pg.click(process.env.PLAIN ? '#xcalt' : '#xcgo'); let shot = 0; if (run === 0) { await pg.waitForTimeout(500); await pg.screenshot({ path:out + `/xs_lobby_${W}.png` }); }
   for (let t = 0; t < 1600; t++) { await pg.waitForTimeout(250); const s = await pg.evaluate(() => ({ c:!!document.querySelector('[data-xp]'), e:!!document.querySelector('#xpok') })); if (s.c) await pg.waitForTimeout(200);
    if (s.e) break; if (s.c) { if (shot++ < 4) await pg.screenshot({ path:out + `/xs_card_${W}_${run}_${shot}.png` }); await pg.evaluate(() => document.querySelector('[data-xp]').click()); } else { if (t === 30 && run === 0) { await pg.screenshot({ path:out + `/xs_pan_${W}.png` }); const tg = await pg.$('#xpan .xptg'); if (tg) { await tg.click(); await pg.waitForTimeout(200); await pg.screenshot({ path:out + `/xs_panopen_${W}.png` }); } const q = await pg.$('#xpan .xpi'); if (q) { await q.click(); await pg.waitForTimeout(200); await pg.screenshot({ path:out + `/xs_pantip_${W}.png` }); await q.click(); await pg.waitForTimeout(100); console.log('tip fermé', await pg.evaluate(() => document.querySelector('#xpan .xptip').hidden)); } else console.log('pas de panneau'); } await pg.evaluate(() => { try { skipBtn.click(); } catch (_) {} }); } }
   await pg.waitForTimeout(300); await pg.screenshot({ path:out + `/xs_end_${W}_${run}.png` });
   console.log(W, run, JSON.stringify(await pg.evaluate(() => ({ r:st.roster.slice(-2).map(b => [b.name, b.fights, b.sh || 0]), atk:st.atk, h:st.expH[0], txt:document.querySelector('#ovc').innerText.slice(0, 200) }))));
   await pg.click('#xpok'); await pg.waitForTimeout(300); }
  await pg.close(); }
 console.log('erreurs', errs.slice(0, 5)); await br.close(); })();
