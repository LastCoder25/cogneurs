// la carte active est grisée dès que son icône d'action quitte la barre (data-pre), avant l'événement
const { chromium } = require('playwright'); const path = require('path');
(async () => { const br = await chromium.launch(); const er = []; const pg = await br.newPage({ viewport:{ width:390, height:780 }, deviceScaleFactor:2 }); pg.on('pageerror', e => er.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + path.join(__dirname, '..', 'index.html')); await pg.waitForTimeout(1200); await pg.addScriptTag({ path: path.join(__dirname, 'lib.js') });
 const o = await pg.evaluate(async () => { ovEl.hidden = true; busy = false; const b = __B.player(40, 'hasard'); if (!st.roster.includes(b)) st.roster.push(b); fight(b, makeRival(40, 'humain')); const out = []; let pre = 0, grey = 0;
  for (let t = 0; t < 30; t++) { await new Promise(r => setTimeout(r, 250)); document.querySelectorAll('.ptb').forEach(x => { if (!/▴/.test(x.textContent)) x.click(); }); const bx = document.querySelector('.badges'); if (!bx) continue; const p = bx.querySelectorAll('.badge[data-pre="1"]').length, g = bx.querySelectorAll('.badge.bgu').length; if (p) pre++; if (p && g >= p) grey++; }
  return { framesAvecPre: pre, framesGrisees: grey }; });
 await pg.screenshot({ path:'/tmp/pregrey.png' }); console.log(JSON.stringify(o), er); await br.close(); })();
