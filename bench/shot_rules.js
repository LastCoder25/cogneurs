const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const errs = [];
 for (const w of [326, 390]) { const pg = await br.newPage({ viewport:{ width:w, height:760 }, deviceScaleFactor:1 }); pg.on('pageerror', e => errs.push(String(e)));
  await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500);
  await pg.evaluate(() => { const d = document.createElement('div'); d.id = 'rtest'; d.style.cssText = 'position:fixed;inset:0;z-index:99999;overflow:auto;background:#1b120d;padding:10px'; d.innerHTML = rulesHtml(); document.body.appendChild(d); const s = [...d.querySelectorAll('details.rsec')].find(x => /Cartes et raret/.test(x.textContent)); s.open = true; const li = [...s.querySelectorAll('li')].find(x => /Chaque tour, une branche/.test(x.textContent)); li.scrollIntoView({ block:'center' }); li.style.outline = '2px dashed #f2b33d'; });
  await pg.waitForTimeout(300); await pg.screenshot({ path:`/tmp/rules${w}.png` }); }
 console.log(errs); await br.close(); })();
