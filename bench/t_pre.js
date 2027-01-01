const { chromium } = require('playwright'); const W = +(process.argv[2] || 326);
(async () => { const br = await chromium.launch(); const er = []; const pg = await br.newPage({ viewport:{ width:W, height:800 }, deviceScaleFactor:2 }); pg.on('pageerror', e => er.push(e.message));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1200); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 const o = await pg.evaluate(async () => { ovEl.hidden = true; const b = __B.player(12, 'sorts2'); b.stp = {}; st.roster.length = 0; st.roster.push(b); cur = 0;
  openStatsScreen(b, () => {}); await new Promise(q => setTimeout(q, 300)); document.querySelector('[data-pre="str"]').click(); await new Promise(q => setTimeout(q, 200));
  const r = { vo: JSON.stringify(b.vo), q: [...document.querySelectorAll('.stpq')].map(e => e.textContent).join(','), warn: (document.querySelector('.pre-w') || {}).textContent || '', btns: document.querySelectorAll('.pre-c').length }; return r; });
 await pg.screenshot({ path:'/tmp/pre_' + W + '.png' }); console.log(JSON.stringify(o), er); await br.close(); })();
