// armes souples en plein coup : 6 images par arme, crop du cogneur de gauche ; node shot_flexstrike.js [largeur]
const { chromium } = require('playwright'); const VW = +(process.argv[2] || 326);
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:VW, height:760 }, deviceScaleFactor:2 }); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1800); await pg.evaluate(() => { ovEl.hidden = true; }); await pg.waitForTimeout(500);
 const Ws = ['fleau','nunchaku','fouet','lasso'], urls = [];
 for (const W of Ws) {
  await pg.evaluate(async W => { speed = 1; const A = makeRival(30), B = makeRival(30); A.sk = A.sk.filter(x => !isWpn(x)).concat([W]); setFighters(A, B); await new Promise(r => setTimeout(r, 600)); window.__p = play({ k:'melee', a:0, d:1, w:W, hits:[{ r:'hit', dmg:9 }], hp:[A.hp, B.hp - 9], q:2 }); }, W);
  for (let i = 0; i < 3; i++) { await pg.waitForTimeout(170); urls.push(await pg.evaluate(() => { const c = cv, w = c.width, h = c.height, o = document.createElement('canvas'); o.width = w; o.height = h*0.6; o.getContext('2d').drawImage(c, 0, h*0.12, w, h*0.6, 0, 0, w, h*0.6); return o.toDataURL('image/png'); })); }
  await pg.waitForTimeout(1200); }
 await pg.evaluate(u => { document.body.insertAdjacentHTML('afterbegin', '<div style="position:fixed;inset:0;z-index:9999;background:#222;display:grid;grid-template-columns:repeat(3,1fr);gap:2px;overflow:auto">' + u.map(x => `<img src="${x}" style="width:100%">`).join('') + '</div>'); }, urls);
 await pg.waitForTimeout(400); await pg.screenshot({ path:'/tmp/flex.png' }); console.log(errs.slice(0,3)); await br.close(); })();
