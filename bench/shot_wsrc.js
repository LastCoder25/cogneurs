// capture : fiche « Source » d'une arme à deux mains épique (arbre des évolutions) à 326/390 px
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(), errs = [];
 for (const W of [326, 390]) { const pg = await br.newPage({ viewport:{ width:W, height:780 } }); pg.on('pageerror', e => errs.push(String(e)));
  await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:__dirname + '/lib.js' });
  await pg.evaluate(() => { Math.random = seeded(hash('ws')); const b = __B.player(40, 'hasard'); st.roster.push(b); b.name = 'Rama'; b.sk = b.sk.filter(k => !isWpn(k)); b.sk.push('baton'); b.wq = { baton:3 }; b.lv = Object.assign({}, b.lv, { baton:4 }); b.wp = Object.assign({}, b.wp, { baton:3 }); b.wx = { baton:73 }; weaponSource(b, 'baton', null, null); });
  await pg.waitForTimeout(300); await pg.screenshot({ path:`/tmp/ws_${W}.png` }); await pg.close(); }
 console.log('erreurs', errs); await br.close(); })();
