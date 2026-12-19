// coffre du Grand donjon : ouverture pour de nombreux cogneurs / niveaux / races, aucune exception attendue. Aucun réseau.
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:390, height:844 } }); const er = [];
 pg.on('pageerror', e => er.push('PE ' + String(e).slice(0, 300))); pg.on('console', m => { if (m.type() === 'error') er.push('CE ' + m.text().slice(0, 300)); });
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:__dirname + '/lib.js' });
 const out = await pg.evaluate(async () => { const bad = [], dk = DUN[0]; let n = 0;
  for (const race of ['humain', 'robot', 'squelette', 'orc', 'golem', 'elem']) for (const L of [10, 30, 60, 90]) for (const prof of ['hasard', 'tank', 'sorts2']) for (let s = 0; s < 3; s++) {
   try { window.__RACE = race; Math.random = seeded(hash('dc' + race + L + prof + s)); const b = __B.player(L, prof); b.name = 'Zz'; st.roster.length = 0; st.roster.push(b); st.sel = 0; cur = 0;
    for (const dl of [1, 4, 8, 10]) { const p = dunChest(b, dk, dl); await new Promise(r => setTimeout(r, 30)); const none = document.querySelector('#dcnone'); if (!none) { bad.push([race, L, prof, dl, 'pas de coffre']); continue; } none.click(); await p; n++; } }
   catch (e) { bad.push([race, L, prof, s, String(e.stack).split('\n').slice(0, 3).join(' | ')]); } }
  return { n, bad: bad.slice(0, 8), nb: bad.length }; });
 console.log(JSON.stringify(out), JSON.stringify(er.slice(0, 5))); await br.close(); })();
