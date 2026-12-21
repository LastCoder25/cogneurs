const { chromium } = require('playwright'); const path = require('path');
(async () => { const br = await chromium.launch(); const er = [];
 for (const w of [326, 360, 390]) { const pg = await br.newPage({ viewport:{ width:w, height:800 }, deviceScaleFactor:2 }); pg.on('pageerror', e => er.push(String(e)));
  await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await pg.goto('file://' + path.join(__dirname, '..', 'index.html')); await pg.waitForTimeout(1200); await pg.addScriptTag({ path: path.join(__dirname, 'lib.js') });
  await pg.evaluate(() => { ovEl.hidden = true; const d = document.createElement('div'); d.id = 'gl'; d.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#14101c;overflow:auto;padding:10px'; d.innerHTML = '<div class="kd">🎓</div>' + cxClassesHtml(); document.body.appendChild(d); d.querySelectorAll('details.cxd, details.cxarch').forEach((x, i) => { x.open = true; }); });
  await pg.waitForTimeout(500); await pg.screenshot({ path:'/tmp/gl_' + w + '.png' }); await pg.close(); }
 console.log(er); await br.close(); })();
