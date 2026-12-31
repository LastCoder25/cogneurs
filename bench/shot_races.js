// duel en cours pour chaque race à une largeur : node shot_races.js 326 → /tmp/rc_<race>_<W>.png (planche /tmp/rc_<W>.png)
const { chromium } = require('playwright'); const W = +process.argv[2] || 326; const er = [];
(async () => { const br = await chromium.launch();
 for (const race of ['robot','squelette','orc','golem','elem']) { const pg = await br.newPage({ viewport:{ width:W, height:700 } }); pg.on('pageerror', e => er.push(race + ' ' + e));
  await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort()); await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1200);
  await pg.evaluate(r => { window.__RACE = r; }, race); await pg.addScriptTag({ path:__dirname + '/lib.js' });
  await pg.evaluate(async () => { st.tuto = 'done'; st.nvSys = 1; ovEl.hidden = true; const b = __B.player(25, 'hasard'); if (!st.roster.includes(b)) st.roster.push(b); const foe = makeRival(25, window.__RACE === 'elem' ? 'elem' : window.__RACE); baseSpeed = 1; speed = 1; fight(b, foe); await new Promise(r => setTimeout(r, 4500)); });
  await pg.screenshot({ path:`/tmp/rc_${race}_${W}.png` }); await pg.close(); }
 console.log('erreurs', JSON.stringify(er)); await br.close(); })();
