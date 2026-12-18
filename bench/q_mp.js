const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:390, height:800 } }); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1800); await pg.evaluate(() => { ovEl.hidden = true; });
 console.log(await pg.evaluate(() => { const b = st.roster[0] || newFighter('humain'); if (!st.roster.includes(b)) st.roster.push(b); b.name = 'Brakka'; b.lvl = 20; st.friends = [{ p:'Ami', u:'x' }]; save(); showHome('donjons'); ovEl.hidden = false; const r = [busy, st.roster.length, b.inDun, b.pending]; try { mpSalon(); } catch (e) { r.push(String(e)); } r.push(!!document.querySelector('#mpadd'), !!document.querySelector('.mps')); return JSON.stringify(r); }), errs); await br.close(); })();
