const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const errs = [];
 for (const w of [326, 390]) { const pg = await br.newPage({ viewport:{ width:w, height:700 } }); pg.on('pageerror', e => errs.push(String(e)));
  await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path: __dirname + '/lib.js' });
  await pg.evaluate(() => { window.__DEVP = 1; Math.random = seeded(hash('dv')); const b = __B.player(90, 'hasard'); if (!b.sk.includes('feu')) b.sk.push('feu');
   const d = document.createElement('div'); d.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#1b120d;padding:8px;overflow:auto'; const t = document.createElement('div'); t.className = 'btip'; t.style.cssText = 'position:relative;left:0;transform:none;width:auto;margin-bottom:8px'; t.innerHTML = skTipHtml(b, 'feu'); d.appendChild(t);
   const w = weaponsEq(b).find(k => SK[k].dmg); if (w) { const t2 = t.cloneNode(); t2.innerHTML = skTipHtml(b, w); d.appendChild(t2); } document.body.appendChild(d); });
  await pg.waitForTimeout(300); await pg.screenshot({ path:`/tmp/tip${w}.png` }); }
 console.log(errs); await br.close(); })();
