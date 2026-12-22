const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(), pg = await br.newPage({ viewport:{ width:326, height:780 }, deviceScaleFactor:2 }); await pg.route(/^https?:/, r => r.abort());
  await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1200); await pg.addScriptTag({ path:__dirname + '/lib.js' });
  await pg.evaluate(() => { const a = __B.player(12, 'hasard'); a.name = 'Garie'; st.roster.push(a); st.cur = 0; st.tuto = 'done'; saveLast = 0; save(); });
  await pg.reload(); await pg.waitForTimeout(2500);
  await pg.evaluate(() => { closeOv(); }); await pg.waitForTimeout(500); await pg.screenshot({ path:'/tmp/ren_a.png' });
  await pg.evaluate(() => document.querySelector('[data-ren]').click()); await pg.waitForTimeout(400); await pg.screenshot({ path:'/tmp/ren_b.png' }); await br.close(); })();
