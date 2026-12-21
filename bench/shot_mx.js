const { chromium } = require('playwright'); const path = require('path');
(async () => { const br = await chromium.launch(); const er = []; const pg = await br.newPage({ viewport:{ width:+(process.argv[2]||326), height:780 }, deviceScaleFactor:2 }); pg.on('pageerror', e => er.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + path.join(__dirname, '..', 'index.html')); await pg.waitForTimeout(1200); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 await pg.evaluate(() => { const b = __B.player(30, 'hasard'); const pet = Object.keys(SK).find(k => isPet(k) && SK[k].rar === 0) || Object.keys(SK).find(k => isPet(k));
  const offs = [{ t:'pq', id:pet, from:1, q:3 }, { t:'pa', id:'rage', old:'rage' }, { t:'sq', id:'feu', from:1, q:3 }, { t:'boost', id:'rage', from:0, q:2 }, { t:'wq', id:'epee', q:3 }, { t:'st', s:'str', v:2 }, { t:'st2', s:['str','mag'], v:[2,1] }];
  let h = ''; for (let i = 0; i < offs.length; i++) { try { h += cardHtml(b, offs[i], i); } catch (e) { h += '<p>' + e.message + '</p>'; } }
  document.body.innerHTML = '<div style="padding:8px" class="lvx">' + h + '</div>'; document.body.style.overflow = 'auto'; });
 await pg.waitForTimeout(1800); await pg.screenshot({ path:'/tmp/mx.png', fullPage:true }); console.log(er); await br.close(); })();
