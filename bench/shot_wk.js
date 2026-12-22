const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(), errs = [];
 for (const W of [326, 390]) { const pg = await br.newPage({ viewport:{ width:W, height:780 } }); pg.on('pageerror', e => errs.push(String(e)));
  await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await pg.clock.setFixedTime(new Date('2026-12-14T12:00:00')); await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:__dirname + '/lib.js' });
  await pg.evaluate(() => { Math.random = seeded(hash('xs')); for (const [L, n] of [[30, 'Brakka'], [25, 'Ysolde']]) { const b = __B.player(L, 'hasard'); b.name = n; if (n==='Ysolde') { b.look.race='robot'; b.race='robot'; } b.fights = 10; b.rivals = [makeRival(L, 'humain')]; st.roster.push(b); } try { closeOv(); } catch (_) {} busy = false; cur = 0; refresh(); });
  await pg.waitForTimeout(800); await pg.evaluate(() => openHome('tours')); await pg.waitForTimeout(1500); await pg.screenshot({ path:'/tmp/wk' + W + '.png' }); }
 console.log(errs); await br.close(); })();
