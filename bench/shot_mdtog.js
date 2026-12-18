const { chromium } = require('playwright'); const path = require('path');
(async () => { const br = await chromium.launch(); const er = [];
 for (const w of [326, 360, 390]) { const pg = await br.newPage({ viewport:{ width:w, height:700 }, deviceScaleFactor:2 }); pg.on('pageerror', e => er.push(String(e)));
  await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await pg.goto('file://' + path.join(__dirname, '..', 'index.html')); await pg.waitForTimeout(1200);
  const r = await pg.evaluate(() => { ovEl.hidden = true; const d = document.createElement('div'); d.style.cssText = 'position:fixed;top:60px;left:8px;right:8px;z-index:9999;background:#222;padding:8px'; d.innerHTML = manToggleHtml(); document.body.appendChild(d); const t = d.querySelector('.mdtog'); const o = t.scrollWidth > t.clientWidth + 1; st.man = true; d.innerHTML += manToggleHtml(); return { over:o, h:t.offsetHeight }; });
  console.log(w, JSON.stringify(r)); await pg.screenshot({ path:'/tmp/mdtog_' + w + '.png', clip:{ x:0, y:40, width:w, height:160 } }); await pg.close(); }
 console.log(er); await br.close(); })();
