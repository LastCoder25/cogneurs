// Reliquaire : dépôt d'une pièce de set ÉQUIPÉE depuis l'écran de l'emplacement. Aucun réseau.
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(), er = []; const pg = await br.newPage({ viewport:{ width:360, height:800 } }); pg.on('pageerror', e => er.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1800); await pg.evaluate(() => { ovEl.hidden = true; });
 await pg.evaluate(() => { const b = newFighter('Brakka', 'm'); b.lvl = 40; st.roster.push(b); cur = 0; const o = gearMake(b, 40, 5); o.set = 'ber'; o.s = 'feet'; gearFill(o, b); b.gear = { feet:o }; st.rel = []; gearOpen(b, 'feet'); });
 await pg.waitForTimeout(400); await pg.screenshot({ path:'/tmp/relw.png' }); await pg.click('#equrl'); await pg.waitForTimeout(300);
 console.log(await pg.evaluate(() => [st.rel.length, !!st.roster[0].gear])); console.log('erreurs', er); await br.close(); })();
