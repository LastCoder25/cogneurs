const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const pg = await br.newPage();
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.evaluate(() => { ovEl.hidden = true; });
 console.log(await pg.evaluate(() => { const o = []; for (const id in SK) { const s = SK[id]; if (/foudre|éclair|eclair/i.test(s.n || '') && !s.dun) o.push(id + ' | ' + s.n + ' | rar ' + s.rar + ' | k ' + s.k + (s.alias ? ' | alias ' + s.alias : '') + (s.evo ? ' | evo ' + s.evo : '')); } return o.slice(0, 40).join('\n'); }));
 await br.close(); })();
