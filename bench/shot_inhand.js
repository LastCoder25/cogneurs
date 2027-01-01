// armes redessinées tenues en main (repos), crop du cogneur de gauche ; node shot_inhand.js
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:390, height:844 }, deviceScaleFactor:2 }); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1800); await pg.evaluate(() => { ovEl.hidden = true; }); await pg.waitForTimeout(500);
 const Ws = ['v_w_marteau1','v_w_halle4','v_w_espa4','v_w_fleau4','v_w_arc2','v_w_cloche1','v_w_poulet4','s_chaine_lourd'];
 const urls = [];
 for (const W of Ws) {
  await pg.evaluate(async W => { speed = 1; const A = makeRival(30), B = makeRival(30); A.sk = A.sk.filter(x => !isWpn(x)).concat([W]); A.bk = undefined; A.bsh = undefined; setFighters(A, B); await new Promise(r => setTimeout(r, 700)); }, W);
  urls.push(await pg.evaluate(() => { const c = cv, w = c.width, h = c.height, o = document.createElement('canvas'); o.width = w*0.5; o.height = h; o.getContext('2d').drawImage(c, 0, 0, w*0.5, h, 0, 0, w*0.5, h); return o.toDataURL('image/png'); })); }
 await pg.evaluate(u => { document.body.insertAdjacentHTML('afterbegin', '<div style="position:fixed;inset:0;z-index:9999;background:#222;display:grid;grid-template-columns:repeat(4,1fr);gap:4px;overflow:auto">' + u.map((x, i) => `<img src="${x}" style="width:100%;">`).join('') + '</div>'); }, urls);
 await pg.waitForTimeout(400); await pg.screenshot({ path:'/tmp/inhand.png' }); console.log(errs.slice(0,3)); await br.close(); })();
