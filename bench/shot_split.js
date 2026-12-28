const { chromium } = require('playwright');
const W = +process.argv[2] || 390;
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:W, height:844 }, deviceScaleFactor:1 }); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(2000);
 await pg.evaluate(() => { for (const L of [12, 22, 30]) { const b = newFighter('Test' + L, 'm'); b.lvl = L; st.roster.push(b); } st.test = true; st.roster.forEach(b => b.fights = 5); cur = 0; homeOpen = true; showHome('ecurie'); });
 await pg.waitForTimeout(6000);
 const o = await pg.evaluate(() => ({ apall: !!document.querySelector('#apall'), tall: !!document.querySelector('#tall'), routine: !!document.querySelector('#routine'), lk: document.querySelectorAll('.lkr').length, t: (document.querySelector('#tall')||{}).textContent }));
 console.log(JSON.stringify(o), await pg.evaluate(() => [routineJetons(), st.roster.map(x => [x.fights, apBlocked(x)])]), await pg.evaluate(() => { const e = document.querySelector('#apall'); const r = e.getBoundingClientRect(); const c = getComputedStyle(e.parentElement); return [r.top, r.height, c.display, e.parentElement.className, e.parentElement.getBoundingClientRect().height]; })); await pg.screenshot({ path:'/tmp/split_' + W + '.png' }); console.log(errs); await br.close(); })();
