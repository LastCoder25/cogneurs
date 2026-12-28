const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:390, height:844 } }); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(2000);
 await pg.evaluate(() => { for (const L of [12, 22]) { const b = newFighter('T' + L, 'm'); b.lvl = L; b.fights = 5; st.roster.push(b); } st.test = true; cur = 0; homeOpen = true; showHome('ecurie'); });
 await pg.waitForTimeout(4000);
 const q = await pg.evaluate(() => tourQueueAll().length);
 await pg.evaluate(() => document.querySelector('#tall').click()); await pg.waitForTimeout(3000);
 console.log('queue', q, 'routineOn', await pg.evaluate(() => routineOn), 'busy/ov', await pg.evaluate(() => [busy, !ovEl.hidden, tourQueue.length]), errs); await br.close(); })();
