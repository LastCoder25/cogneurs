// capture de la feuille d'une arme (calcul des dégâts) à 326/390 px
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(), errs = [];
 for (const W of [326, 390]) { const pg = await br.newPage({ viewport:{ width:W, height:780 } }); pg.on('pageerror', e => errs.push(String(e)));
  await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:__dirname + '/lib.js' });
  await pg.evaluate(() => { Math.random = seeded(hash('kc')); const b = __B.player(40, 'hasard'); st.roster.push(b); b.name = 'Rama'; if (!b.sk.includes('dague')) b.sk.push('dague'); const h = skTipHtml(b, 'dague'); const d = document.createElement('div'); d.id = 'kcbox'; d.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#241810;padding:12px;overflow:auto;color:#fff'; d.innerHTML = h; document.body.appendChild(d); });
  await pg.waitForTimeout(300); await pg.screenshot({ path:`/tmp/kc_${W}.png` }); await pg.close(); }
 console.log('erreurs', errs); await br.close(); })();
