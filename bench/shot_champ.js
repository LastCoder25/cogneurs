// feuille des adversaires (capture) ; arg = largeur ; env LV
const { chromium } = require('playwright'); const w = +process.argv[2] || 390, LV = +(process.env.LV || 12);
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:w, height:1700 }, deviceScaleFactor:1 }); const er = []; pg.on('pageerror', e => er.push(String(e).slice(0, 120)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:__dirname + '/lib.js' });
 await pg.evaluate(async (LV) => { Math.random = seeded(hash('sf')); const b = __B.player(LV, "hasard"); b.ws = 4; b.name = 'Brakka'; b.fights = 10; st.roster.push(b); b.rivals = rivalsFor(b); b.rvv = RIV_VER; cur = 0; try { closeOv(); } catch (_) {} ovEl.hidden = true; try { refresh(); } catch (_) {} await new Promise(r => setTimeout(r, 3500)); foesOpen = true; renderSide(); await new Promise(r => setTimeout(r, 9000)); }, LV);
 await pg.waitForTimeout(1500); await pg.screenshot({ path:'/tmp/foes_' + w + '.png' }); console.log(w, er.length ? er : 'ok'); await br.close(); })();
