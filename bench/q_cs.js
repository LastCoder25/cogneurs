const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:390, height:900 } });
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1800); await pg.evaluate(() => { ovEl.hidden = true; });
 await pg.evaluate(() => { const b = st.roster[0] || newFighter('humain'); if (!st.roster.includes(b)) st.roster.push(b); b.lvl = 30; save(); showHome('donjons'); ovEl.hidden = false; }); await pg.waitForTimeout(1500);
 console.log(await pg.evaluate(() => { const t = document.querySelector('#xmp'), o = []; const r = t.getBoundingClientRect(); const cs = getComputedStyle(t); o.push(['tile', r.x, r.width, cs.paddingLeft, cs.justifyContent, cs.gap]); for (const c of t.children) { const q = c.getBoundingClientRect(), k = getComputedStyle(c); o.push([c.className, q.x, q.width, k.marginLeft, k.flex]); } return JSON.stringify(o); }));
 await br.close(); })();
