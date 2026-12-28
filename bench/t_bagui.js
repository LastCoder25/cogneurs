// deux sacs en combat : rangées séparées (gs/gw/bbrk) et cartes grisées (bgu)
const { chromium } = require('playwright'); const path = require('path');
(async () => { const br = await chromium.launch(); const er = []; const pg = await br.newPage({ viewport:{ width:390, height:780 }, deviceScaleFactor:2 }); pg.on('pageerror', e => er.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + path.join(__dirname, '..', 'index.html')); await pg.waitForTimeout(1200); await pg.addScriptTag({ path: path.join(__dirname, 'lib.js') });
 const o = await pg.evaluate(async () => { ovEl.hidden = true; busy = false; const b = __B.player(40, 'armes2'); if (!st.roster.includes(b)) st.roster.push(b); const foe = makeRival(40, 'humain'); const p = fight(b, foe); const out = []; 
  for (let t = 0; t < 14; t++) { await new Promise(r => setTimeout(r, 700)); document.querySelectorAll('.ptb').forEach(x => { if (!/▴/.test(x.textContent)) x.click(); }); const bx = document.querySelector('.badges'); if (!bx) continue; out.push([JSON.stringify(fs[0].bg), bx.querySelectorAll('.badge.gs').length, bx.querySelectorAll('.badge.gw').length, bx.querySelectorAll('.bbrk').length, bx.querySelectorAll('.badge.bgu').length]); if (t === 6) window.__mid = 1; }
  return out; });
 await pg.screenshot({ path:'/tmp/pbag2.png' }); console.log(JSON.stringify(o), er); await br.close(); })();
