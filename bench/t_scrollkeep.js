// un redessin de la même fiche ne ramène pas en haut ; changer de cogneur ou d'onglet oui
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(), errs = []; const pg = await br.newPage({ viewport:{ width:390, height:600 } }); pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:__dirname + '/lib.js' });
 const R = await pg.evaluate(async () => { Math.random = seeded(hash('sk')); for (const n of ['A1', 'B2']) { const b = __B.player(40, 'hasard'); b.name = n; st.roster.push(b); } ovEl.hidden = true; cur = 0; tab = 'fiche'; renderSide(); await new Promise(r => setTimeout(r, 400));
  const y1 = (bodyEl.scrollTop = 300, bodyEl.scrollTop); renderSide(); const y2 = bodyEl.scrollTop; cur = 1; renderSide(); const y3 = bodyEl.scrollTop; return { max:bodyEl.scrollHeight - bodyEl.clientHeight, y1, y2, y3 }; });
 console.log(JSON.stringify(R), 'erreurs', errs); await br.close(); })();
