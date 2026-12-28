const { chromium } = require('playwright'); const path = require('path'); const w=+process.argv[2]||326;
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:w, height:900 } }); const er=[]; pg.on('pageerror', e => er.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + path.join(__dirname, '..', 'index.html')); await pg.waitForTimeout(1500); await pg.addScriptTag({ path: path.join(__dirname, 'lib.js') });
 await pg.evaluate(() => { ovEl.hidden = true; CLV.on = true; const b = __B.player(30, 'sorts2'); b.name = 'Brakka'; st.roster = [b]; cur = 0; window.__b = b; b.cl = { feu:12, givre:20 }; b.cx = { feu:20 }; b.sq = Object.assign({}, b.sq, { givre:0 }); refresh(); });
 await pg.waitForTimeout(600); await pg.evaluate(() => { skillsAll(window.__b); }); await pg.waitForTimeout(500); await pg.screenshot({ path:'/tmp/clv_comp_' + w + '.png' });
 await pg.evaluate(() => { closeOv(); const b = window.__b; b.pending = [{ t:'sk', id:'feu', q:3 }, { t:'sk', id:'poison', q:0 }, { t:'sk', id:'bond', q:1 }]; try { openLevel(); } catch (e) { window.__le = String(e); } });
 await pg.waitForTimeout(800); await pg.screenshot({ path:'/tmp/clv_cards_' + w + '.png' }); console.log(w, er, await pg.evaluate(() => window.__le)); await br.close(); })();
