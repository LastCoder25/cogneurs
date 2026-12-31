// planches image par image de chaque technique d'arme ; node shot_wt.js -> /tmp/wt_<id>_<i>.png
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:390, height:844 }, deviceScaleFactor:1 }); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1800); await pg.evaluate(() => { ovEl.hidden = true; }); await pg.waitForTimeout(400);
 const ids = await pg.evaluate(() => Object.keys(WT)); const fs_ = require('fs'); const meta = {};
 for (const id of ids) {
  meta[id] = await pg.evaluate(async id => { speed = 1; const WP = { tr:'epee', lg:'dague', co:'marteau', pe:'lance', di:'arc', sp:'fleau' }; const T = WT[id], w = WP[T.fam] || 'epee'; const A = makeRival(30), B = makeRival(30); setFighters(A, B); await new Promise(r => setTimeout(r, 200)); window.__p = play({ k:'wt', tn:id, w, a:0, d:1, thr:!!(SK[w] && SK[w].thr || w === 'arc'), h:{ r:'hit', dmg:9 }, hp:[A.hp, B.hp - 9], q:2 }); return T.fam + ':' + w; }, id);
  for (let i = 0; i < 6; i++) { await pg.waitForTimeout(100); const d = await pg.evaluate(() => cv.toDataURL('image/png')); fs_.writeFileSync(`/tmp/wt_${id}_${i}.png`, Buffer.from(d.split(',')[1], 'base64')); }
  await pg.waitForTimeout(900); }
 fs_.writeFileSync('/tmp/wt_meta.json', JSON.stringify(meta)); console.log(ids.length, errs.slice(0,3)); await br.close(); })();
