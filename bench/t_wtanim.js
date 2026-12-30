// joue l'animation de chaque technique d'arme (play d'un événement wt) : aucune exception attendue ; usage : node t_wtanim.js
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:390, height:844 } }); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1800); await pg.evaluate(() => { ovEl.hidden = true; });
 const R = await pg.evaluate(async () => { speed = 14; const out = { n:0, err:[] }; const WP = { tr:'epee', lg:'dague', co:'marteau', pe:'lance', di:'arc', sp:'fleau' };
  for (const id of Object.keys(WT)) { const T = WT[id], w = WP[T.fam] || 'epee'; try { setFighters(makeRival(20), makeRival(20)); await Promise.race([play({ k:'wt', tn:id, w, a:0, d:1, thr:!!(SK[w] && (SK[w].thr || SK[w].two && w === 'arc')), h:{ r:'hit', dmg:9 }, hp:[fs[0].hp, fs[1].hp], q:2 }), new Promise((_, rj) => setTimeout(() => rj(new Error('timeout')), 6000))]); out.n++; } catch (e) { out.err.push(id + ':' + e.message); } }
  return out; });
 console.log(JSON.stringify(R), 'erreurs', errs.slice(0, 3)); await br.close(); })();
