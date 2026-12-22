const { chromium } = require('playwright'); const path = require('path');
(async () => { const br = await chromium.launch(); const er = []; const pg = await br.newPage({ viewport:{ width:326, height:780 } }); pg.on('pageerror', e => er.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + path.join(__dirname, '..', 'index.html')); await pg.waitForTimeout(1200); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 const o = await pg.evaluate(() => { const r = {}; for (const cls of ['pois','mage','tank','melee','heal','dist']) { const c = expBlank('T', {}, 40); xcApply(c, cls + ':' + xcStyles(cls)[0].id + ':10:5'); const st = new Set(); let n = 0; for (let i = 0; i < 150; i++) for (const x of expOffs(c, false)) if (x.id && SK[x.id] && SK[x.id].arch) { st.add(SK[x.id].arch); n++; } r[cls] = { xf: c.__xf, styles: [...st].length, of: Object.keys(ARCH).filter(k => ARCH[k].cls === cls && ARCH[k].race === 'humain').length, n, key: xcKeyIn(c, [{t:'sk', id:'feu'}], false).length }; } return r; });
 console.log(JSON.stringify(o), er); await br.close(); })();
