const { chromium } = require('playwright'); const path = require('path');
(async () => { const br = await chromium.launch(); const er = []; const pg = await br.newPage(); pg.on('pageerror', e => er.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + path.join(__dirname, '..', 'index.html')); await pg.waitForTimeout(1200); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 const o = await pg.evaluate(() => { const c = expBlank('T', {}, 30); xcApply(c, 'pois:venin:3:1'); const a = xcxDom('pois:venin', c); const S = xcStyles('pois').find(s => s.id === 'chimie'); for (const id of (S.pf || []).slice(0, 5).concat(S.key ? [S.key] : [])) if (!c.sk.includes(id)) c.sk.push(id); return [a, xcxDom('pois:venin', c), xcStyles('pois').map(s => [s.id, (s.pf||[]).length, s.key]), S.pf]; });
 console.log(JSON.stringify(o), er); await br.close(); })();
