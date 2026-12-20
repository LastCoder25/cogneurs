const { chromium } = require('playwright'); const path = require('path');
(async () => { const br = await chromium.launch(); const er = [];
 for (const w of [326, 390]) { const pg = await br.newPage({ viewport:{ width:w, height:700 }, deviceScaleFactor:2 }); pg.on('pageerror', e => er.push(String(e)));
  await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await pg.goto('file://' + path.join(__dirname, '..', 'index.html')); await pg.waitForTimeout(1200);
  const h = await pg.evaluate(() => { ovEl.hidden = true; const d = document.createElement('div'); d.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#14101c;padding:10px'; st.tips = {}; st.stats.fights = 5; const t = TIPS[3]; d.innerHTML = `<div class="tip" role="note"><span class="tipi">💡</span><p>${t[1]}</p><button type="button" class="tipx">×</button></div>` + fh('xexp2', '🧭', '<b>10 vagues, de zéro.</b> Une classe, une carte par vague ; ses cartes se débloquent avec ton niveau de classe (📖 Glossaire). 🧭 1 jeton <b>par cogneur</b>.'); document.body.appendChild(d); return d.scrollWidth + '/' + innerWidth; });
  await pg.waitForTimeout(300); await pg.screenshot({ path:'/tmp/tip_' + w + '.png' }); console.log(w, h); await pg.close(); }
 console.log(er); await br.close(); })();
