const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{width:360,height:800} }); const errs=[]; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500);
 await pg.evaluate(() => { const b = newFighter('Test', 'm', undefined, 'humain'); st.roster.push(b); prep(b); selectSlot(st.roster.length - 1); foesOpen = true; renderSide(); setTimeout(() => { busy = false; }, 2500); });
 await pg.waitForTimeout(5000); console.log(await pg.evaluate(() => JSON.stringify({q:BGQ.length, run:bgRun, busy, fo:foesOpen, tab})));
 console.log(await pg.evaluate(() => [...document.querySelectorAll('.rkp')].map(e => e.textContent + (e.hidden ? '(h)' : '')).join('|') + ' || ' + [...document.querySelectorAll('.sty')].map(e => e.textContent).join('|')), errs);
 await pg.screenshot({ path:'/tmp/rv.png' }); await br.close(); })();
