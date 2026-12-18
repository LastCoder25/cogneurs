const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const pg = await br.newPage();
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500);
 console.log(await pg.evaluate(() => [8,12,20,30,50,75].map(L => { RL = L; return L + ': ' + [0,1,2,3,4].map(i => (rarF(i)*[0.58,0.26,0.11,0.04,0.01][i]).toFixed(4)).join(' '); }).join('\n')));
 await br.close(); })();
