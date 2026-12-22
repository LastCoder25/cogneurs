const { chromium } = require('playwright'); const path = require('path');
(async () => { const br = await chromium.launch(); const er = []; const pg = await br.newPage(); pg.on('pageerror', e => er.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + path.join(__dirname, '..', 'index.html')); await pg.waitForTimeout(1200); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 const o = await pg.evaluate(() => { const r = {}; for (const cls of ['pois','mage','tank']) for (const lv of [1, 5, 10]) { const c = expBlank('T', {}, 40); xcApply(c, cls + ':' + xcStyles(cls)[0].id + ':' + lv + ':5'); const per = {}; for (const [id, lc, ls] of archOf(c).cards) if (archUnl(c, lc, ls)) { const k = SK[id].arch; per[k] = (per[k] || 0) + 1; } r[cls + lv] = [c.__xsn, per]; } return r; });
 console.log(JSON.stringify(o), er); await br.close(); })();
