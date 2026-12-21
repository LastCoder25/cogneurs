const { chromium } = require('playwright'); const path = require('path');
(async () => { const br = await chromium.launch(); const er = []; const pg = await br.newPage({ viewport:{ width:+(process.argv[2]||326), height:780 }, deviceScaleFactor:2 }); pg.on('pageerror', e => er.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + path.join(__dirname, '..', 'index.html')); await pg.waitForTimeout(1200); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 const info = await pg.evaluate(() => { const b = __B.player(40, 'hasard'); const ev = Object.keys(SK).find(k => SK[k].evo && !isWpn(k) && SK[k].d); const wev = Object.keys(SK).find(k => isWpn(k) && SK[k].evo);
  const offs = [{ t:'grk', id:'feu', v:'a', ab:1, cat:'s' }, { t:'grk', id:'rage', v:'b', ab:2, cat:'p' }, ev ? { t:'sk', id:ev, q:2 } : null, wev ? { t:'wev', id:wev, q:2 } : null, { t:'qev', id:'rage', step:'f', v:Object.keys(QEVO.rage || QEVO[Object.keys(QEVO)[0]])[0] }].filter(Boolean);
  let h = ''; const errs = []; offs.forEach((o, i) => { try { h += cardHtml(b, o, i); } catch (e) { errs.push(o.t + ' ' + e.message); } });
  document.body.innerHTML = '<div style="padding:8px" class="lvx">' + h + '</div>'; document.body.style.overflow = 'auto'; return errs; });
 await pg.waitForTimeout(1800); await pg.screenshot({ path:'/tmp/dp.png', fullPage:true }); console.log(info, er); await br.close(); })();
