const { chromium } = require('playwright'); const path = require('path'); const w = +process.argv[2] || 326;
(async () => { const br = await chromium.launch(), er = []; const pg = await br.newPage({ viewport:{ width:w, height:900 }, deviceScaleFactor:2 }); pg.on('pageerror', e => er.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + path.join(__dirname, '..', 'index.html')); await pg.waitForTimeout(1500); await pg.addScriptTag({ path: path.join(__dirname, 'lib.js') });
 const o = await pg.evaluate(async () => { ovEl.hidden = true; const b = __B.player(40, 'hasard'); st.roster.push(b); cur = st.roster.length - 1; if (typeof selectSlot === 'function') selectSlot(cur); refresh(); await new Promise(r => setTimeout(r, 800)); const sl = document.querySelector('.slots'); if (sl) sl.scrollIntoView(); return { has: !!sl, n: document.querySelectorAll('.slt').length }; });
 await pg.waitForTimeout(400); await pg.screenshot({ path:'/tmp/slots_' + w + '.png' });
 await pg.evaluate(() => { busy = false; const t = document.querySelector('.slt.on'); t && t.click(); }); await pg.waitForTimeout(500); await pg.screenshot({ path:'/tmp/slots2_' + w + '.png' });
 console.log(JSON.stringify(o), er); await br.close(); })();
