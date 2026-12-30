// arme de départ choisie à la création (humain) ; captures 326/390
const { chromium } = require('playwright'); const W = +process.argv[2] || 326;
(async () => { const br = await chromium.launch(), pg = await br.newPage({ viewport:{ width:W, height:760 }, deviceScaleFactor:2 }); const er = []; pg.on('pageerror', e => er.push(String(e))); await pg.route(/^(?!file:)/, r => r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:__dirname + '/lib.js' });
 const r = await pg.evaluate(async () => { st.tuto = 'done'; ovEl.hidden = true; MKC = true; let b; try { b = bkStart(newFighter('Zed', 'm', undefined, 'humain')); } finally { MKC = false; } const o = { w0:weaponsEq(b).length }; window.__b = b; const p = pickStartWeapon(b); await new Promise(r => setTimeout(r, 400)); o.tiles = [...document.querySelectorAll('.swt b')].map(x => x.textContent); window.__shot = 1; return o; });
 await pg.screenshot({ path:'/tmp/sw_' + W + '.png' });
 const r2 = await pg.evaluate(async () => { const btn = document.querySelectorAll('.swt')[3]; const nm = btn.querySelector('b').textContent; btn.click(); await new Promise(r => setTimeout(r, 400)); return { nm, grid:!!document.querySelector('.swgrid'), w:weaponsEq(window.__b), wq:JSON.stringify(window.__b.wq), fw:window.__b.fw, stat:wStatOf(weaponsEq(window.__b)[0]) }; });
 const r3 = await pg.evaluate(() => { const b = null; return 1; });
 console.log(JSON.stringify([r, r2]), er); await br.close(); })();
