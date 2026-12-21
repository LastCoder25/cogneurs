/* 21/12 : démarrage avec une récompense de niveau EN ATTENTE (start() tournait au milieu de js/80 : ultOk/XCLS pas encore initialisés → panneau vide). Doit finir sans erreur. */
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(), pg = await br.newPage({ viewport:{ width:390, height:780 } }), errs = [];
  pg.on('pageerror', e => errs.push(String(e).slice(0, 200))); await pg.route(/^https?:/, r => r.abort());
  const url = 'file://' + __dirname + '/../index.html';
  await pg.goto(url); await pg.waitForTimeout(1200); await pg.addScriptTag({ path:__dirname + '/lib.js' });
  await pg.evaluate(() => { const b = __B.player(12, 'hasard'); b.name = 'Garie'; b.pending = 1; b.lvlq = 1; st.roster.push(b); st.cur = 0; st.tuto = 'done'; saveLast = 0; save(); });
  await pg.reload(); await pg.waitForTimeout(2500);
  const r = await pg.evaluate(() => ({ n: st.roster.length, ov: !document.getElementById('ov') || !document.getElementById('ov').hidden, txt: document.body.innerText.length }));
  console.log(JSON.stringify(r), 'erreurs', errs); await br.close(); })();
