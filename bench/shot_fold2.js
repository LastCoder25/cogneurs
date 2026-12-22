const { chromium } = require('playwright'); const path = require('path');
(async () => { const br = await chromium.launch(); const er = []; const W = +process.argv[2] || 901, H = +process.argv[3] || 1000; const pg = await br.newPage({ viewport:{ width:W, height:H }, deviceScaleFactor:1 }); pg.on('pageerror', e => er.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + path.join(__dirname, '..', 'index.html')); await pg.waitForTimeout(1200); 
 await pg.evaluate(() => { st.tuto = 'done'; for (const L of [6, 7, 7]) { const b = newFighter('Zed' + L, 'm'); b.lvl = L; st.roster.push(b); } cur = 0; homeOpen = true; showHome('ecurie'); });
 await pg.waitForTimeout(9000); await pg.screenshot({ path:'/tmp/fold_roster_' + W + '.png' });
 const ov = await pg.evaluate(() => [...document.querySelectorAll('.htile')].map(t => { const r = t.getBoundingClientRect(); return [...t.querySelectorAll('.tl,.tl *')].some(e => { const q = e.getBoundingClientRect(); return q.left < r.left - 1 || q.right > r.right + 1; }); })); console.log(ov, er); await br.close(); })();
