const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:390, height:844 }, deviceScaleFactor:1 }); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(2000);
 await pg.evaluate(() => { for (const L of [5, 22, 12, 30]) { const b = newFighter('Test' + L, 'm'); b.lvl = L; st.roster.push(b); } cur = 0; homeOpen = true; showHome('ecurie'); });
 await pg.waitForTimeout(9000);
 const o = await pg.evaluate(() => [...document.querySelectorAll('.htile[data-play]')].map(x => x.textContent.slice(0, 30).replace(/\s+/g, ' ')).join(' | ') + ' // rtb=' + !!document.querySelector('.rtb') + ' rsel=' + !!document.querySelector('#rsel'));
 console.log(o); await pg.screenshot({ path:'/tmp/ros2.png' }); console.log(errs); await br.close(); })();
