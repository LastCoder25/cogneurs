const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const pg = await br.newPage();
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500);
 console.log(await pg.evaluate(() => { const a = makeRival(30, 'humain'), b = makeRival(30, 'humain'); a.mag = 60; const ks = {}; for (let i = 0; i < 80; i++) for (const e of simulate(makeRival(30), makeRival(30))) { const k = e.k; ks[k] = ks[k] || JSON.stringify(e).slice(0, 200); } return a.sk.join(',') + '\n' + Object.entries(ks).map(x => x.join(' :: ')).join('\n'); }));
 await br.close(); })();
