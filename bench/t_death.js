const { chromium } = require('playwright'); const W = +(process.argv[2] || 326);
(async () => { const br = await chromium.launch(); const er = []; const pg = await br.newPage({ viewport:{ width:W, height:800 }, deviceScaleFactor:2 }); pg.on('pageerror', e => er.push(e.message));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1200); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 const o = await pg.evaluate(async () => { ovEl.hidden = true; const b = __B.player(20, 'hasard'); b.name = 'Brakka'; b.__xc = 'mage:pyro'; st.roster.length = 0; st.roster.push(b); cur = 0;
  st.trv = { c:JSON.parse(JSON.stringify(b)), nm:b.name, d:0, won:2, el:0, lv:0, rk:1, hp:50, rel:[], ec:0 , kb:{ n:'Gorgrim', t:'x', h:0.4, d:0 } };
  try { trvEnd('dead'); } catch (e) { return 'ERR ' + e.message; } await new Promise(q => setTimeout(q, 400)); return (document.querySelector('.trvdeath') || {}).textContent || 'none'; });
 await pg.screenshot({ path:'/tmp/death_' + W + '.png' }); console.log(o, er); await br.close(); })();
