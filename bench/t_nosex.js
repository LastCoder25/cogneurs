// création : choix masculin/féminin visible pour l'humain seulement
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(), pg = await br.newPage({ viewport:{ width:390, height:780 } }), errs = []; pg.on('pageerror', e => errs.push(String(e))); await pg.route(/^(?!file:)/, r => r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500);
 const vis = async () => pg.evaluate(() => { const e = document.querySelector('.sexsel'); return e ? getComputedStyle(e).display !== 'none' && e.offsetHeight > 0 : null; });
 const o = { debut: await vis() };
 for (const r of ['robot', 'humain', 'squelette', 'orc', 'elem', 'golem', 'humain']) { await pg.evaluate(r => document.querySelector('[data-race="' + r + '"]').click(), r); await pg.waitForTimeout(300); o[r + (o[r] !== undefined ? '2' : '')] = await vis(); }
 await pg.evaluate(() => document.querySelector('[data-race="robot"]').click()); await pg.waitForTimeout(300); await pg.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => /Créer mon cogneur/.test(x.textContent)); if (b) b.click(); }); await pg.waitForTimeout(500); await pg.evaluate(() => document.querySelector('[data-race="robot"]').click()); await pg.waitForTimeout(400); await pg.screenshot({ path:'/tmp/nosex_robot.png' });
 console.log(JSON.stringify(o)); console.log('erreurs', JSON.stringify(errs)); await br.close(); })();
