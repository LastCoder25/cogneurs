// capture image par image des 14 ultimes par arme (5 images à 250 ms, 390 px) -> /tmp/ult_<id>_<i>.png ; usage : node shot_ult.js
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:390, height:700 } }); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1800); await pg.evaluate(() => { ovEl.hidden = true; });
 const ids = await pg.evaluate(() => Object.keys(ULW));
 for (const id of ids) {
  await pg.evaluate(async (id) => { speed = 1; const WP = { tr:'epee', lg:'dague', co:'marteau', pe:'lance', di:'arc', sp:'fleau' }; const w = WP[ULW[id].fam]; setFighters(makeRival(20), makeRival(20));
   window.__u = (async () => { await play({ k:'ult', a:0, d:1, id }); const hits = []; for (let i = 0; i < ULW[id].n; i++) hits.push({ r:i % 4 === 3 ? 'dodge' : 'hit', dmg:5, crit:ULW[id].crit }); await play({ k:'melee', a:0, d:1, hp:[100,100], w, hits, fast:true, ux:id, thr:!!(SK[w] && SK[w].thr) }); })(); }, id);
  for (let i = 0; i < 5; i++) { await pg.waitForTimeout(i ? 450 : 200); const d = await pg.evaluate(() => cv.toDataURL('image/png')); require('fs').writeFileSync('/tmp/ult_' + id + '_' + i + '.png', Buffer.from(d.split(',')[1], 'base64')); }
  await pg.evaluate(() => { speed = 14; return Promise.race([window.__u, new Promise(r => setTimeout(r, 5000))]); });
 }
 console.log(ids.length, 'ultimes, erreurs', errs.slice(0, 3)); require('fs').writeFileSync('/tmp/ult_ids.json', JSON.stringify(ids)); await br.close(); })();
