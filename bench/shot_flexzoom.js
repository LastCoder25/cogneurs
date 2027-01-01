// armes souples en plein coup, zoom serré sur la zone des combattants ; node shot_flexzoom.js ARME1,ARME2 sortie.png
const { chromium } = require('playwright'); const Ws = (process.argv[2] || 'fleau,nunchaku').split(','), OUT = process.argv[3] || '/tmp/flexz.png';
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:390, height:760 }, deviceScaleFactor:2 }); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1800); await pg.evaluate(() => { ovEl.hidden = true; }); await pg.waitForTimeout(500);
 const urls = [];
 for (const W of Ws) {
  await pg.evaluate(async W => { speed = 1; const A = makeRival(30), B = makeRival(30); A.sk = A.sk.filter(x => !isWpn(x)).concat([W]); setFighters(A, B); await new Promise(r => setTimeout(r, 600)); window.__p = play({ k:'melee', a:0, d:1, w:W, thr:!!SK[W].thr, hits:[{ r:'hit', dmg:9 }], hp:[A.hp, B.hp - 9], q:2 }); }, W);
  for (let i = 0; i < 4; i++) { await pg.waitForTimeout(+(process.argv[4]||120)); urls.push(await pg.evaluate(() => { const c = cv, w = c.width, h = c.height, cw = w*0.7, ch = h*0.8, o = document.createElement('canvas'); o.width = cw; o.height = ch; o.getContext('2d').drawImage(c, w*0.15, h*0.2, cw, ch, 0, 0, cw, ch); return o.toDataURL('image/png'); })); }
  await pg.waitForTimeout(1200); }
 await pg.evaluate(u => { document.body.insertAdjacentHTML('afterbegin', '<div style="position:fixed;inset:0;z-index:9999;background:#222;display:grid;grid-template-columns:repeat(2,1fr);gap:2px;overflow:auto">' + u.map(x => `<img src="${x}" style="width:100%">`).join('') + '</div>'); }, urls);
 await pg.waitForTimeout(400); await pg.screenshot({ path:OUT }); console.log(errs.slice(0,3)); await br.close(); })();
