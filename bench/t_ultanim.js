// joue l'animation de chaque ultime par arme (événements ult + melee/ux) : aucune exception attendue ; usage : node t_ultanim.js
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:390, height:844 } }); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1800); await pg.evaluate(() => { ovEl.hidden = true; });
 const R = await pg.evaluate(async () => { speed = 14; const out = { n:0, err:[] }; const WP = { tr:'epee', lg:'dague', co:'marteau', pe:'lance', di:'arc', sp:'fleau' };
  for (const id of Object.keys(ULW)) { const w = WP[ULW[id].fam]; try { setFighters(makeRival(20), makeRival(20)); await Promise.race([(async () => { await play({ k:'ult', a:0, d:1, id }); const hits = []; for (let i = 0; i < ULW[id].n; i++) hits.push({ r:i % 4 === 3 ? 'dodge' : 'hit', dmg:5, crit:ULW[id].crit }); await play({ k:'melee', a:0, d:1, hp:[100,100], w, hits, fast:true, ux:id, thr:!!(SK[w] && SK[w].thr) }); })(), new Promise(r => setTimeout(r, 7000))]); out.n++; } catch (e) { out.err.push(id + ':' + (e.stack||'').split('\n').slice(0,3).join('|').slice(0,200)); } }
  return out; });
 console.log(JSON.stringify(R), 'erreurs', errs.slice(0, 3)); await br.close(); })();
