// voies de niveau 5/10/15 : bonus, re-choix libre, persistance, capture
const { chromium } = require('playwright'); const W = +(process.argv[2] || 326);
(async () => { const br = await chromium.launch(); const er = []; const pg = await br.newPage({ viewport:{ width:W, height:800 }, deviceScaleFactor:2 }); pg.on('pageerror', e => er.push(e.message));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1200); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 const o = await pg.evaluate(async () => { ovEl.hidden = true; const r = {}; const b = __B.player(12, 'hasard'); st.roster.length = 0; st.roster.push(b); cur = 0;
  const f0 = eff(b).str, m0 = eff(b).mag; b.vo = { 5:'str', 10:'str' }; r.str = [f0, eff(b).str]; b.vo = { 5:'mag', 10:'mag', 15:'str' }; r.mag = [m0, eff(b).mag, eff(b).str];
  const c = __B.player(4, 'hasard'); r.low = eff(c).str === statParts(c).str.base + (statParts(c).str.parts.find(p => p.id === 'pts') || { v:0 }).v;
  openStatsScreen(b, () => {}); await new Promise(q => setTimeout(q, 300)); r.rows = document.querySelectorAll('.voie-r').length; r.locked = document.querySelectorAll('.voie-r.lock').length;
  document.querySelector('[data-vo="5:hp"]').click(); await new Promise(q => setTimeout(q, 200)); r.vo = JSON.stringify(b.vo); r.on = document.querySelectorAll('.voie-c.on').length; return r; });
 await pg.screenshot({ path:'/tmp/voie_' + W + '.png' }); console.log(JSON.stringify(o), er); await br.close(); })();
