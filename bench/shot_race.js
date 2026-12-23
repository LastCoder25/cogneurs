const { chromium } = require('playwright'); const path = require('path');
(async () => { const R = process.argv[2] || 'robot'; const W = +process.argv[3] || 326; const T = +process.argv[4] || 4200; const br = await chromium.launch(); const er = [];
 const pg = await br.newPage({ viewport:{ width:W, height:780 }, deviceScaleFactor:2 }); pg.on('pageerror', e => er.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + path.join(__dirname, '..', 'index.html')); await pg.waitForTimeout(1200);
 await pg.evaluate(r => { window.__RACE = r; }, R);
 await pg.addScriptTag({ path: path.join(__dirname, 'lib.js') });
 const o = await pg.evaluate(async ([r, t]) => { window.__RACE = r; ovEl.hidden = true; const b = __B.player(40, 'hasard'); if (!st.roster.includes(b)) st.roster.push(b); const foe = makeRival(40, r); fight(b, foe); await new Promise(x => setTimeout(x, t)); return { race: raceOf(b) }; }, [R, T]);
 await pg.screenshot({ path:'/tmp/rc_' + R + '_' + W + '_' + T + '.png' }); console.log(JSON.stringify(o), er); await br.close(); })();
