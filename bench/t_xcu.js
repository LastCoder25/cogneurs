// Cartes de classe débloquées par le niveau de classe : tirages d'offres par classe et niveau. Aucun réseau.
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(), er = []; const pg = await br.newPage(); pg.on('pageerror', e => er.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:__dirname + '/lib.js' });
 console.log(JSON.stringify(await pg.evaluate(() => { const out = {}; for (const k of Object.keys(XCU)) { out[k] = {}; for (const lv of [1, 3, 5, 10, 0]) { const c = __B.player(30, 'hasard'); xcApply(c, k + ':' + (xcStyles(k)[0] || {}).id + (lv ? ':' + lv : '')); const seen = new Set(); for (let i = 0; i < 300; i++) for (const o of expOffs(c, 2)) if (o && o.t === 'xs') seen.add(o.id); out[k][lv] = [...seen].sort().join(','); } } return out; }), null, 1)); console.log('erreurs', er); await br.close(); })();
