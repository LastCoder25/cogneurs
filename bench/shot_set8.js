const { chromium } = require('playwright'); (async () => { const w = +process.argv[2] || 390; const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:w, height:780 }, deviceScaleFactor:2 });
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort()); const er = []; pg.on('pageerror', e => er.push(String(e)));
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500);
 const h = await pg.evaluate(() => { const it = { s:'head', f:'bru', q:5, l:40, set:'ber' }; st.roster = st.roster || []; return gsBlock.toString().length; });
 await pg.evaluate(() => { const d = document.createElement('div'); d.id = 'zz'; d.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#10131c;padding:12px;color:#eee'; d.innerHTML = '<div class="gset" style="--gc:#e55"><div class="gsh"><b>Panoplie</b></div><ul class="gst"><li>test</li></ul><div class="gsu">' + GU.bru.i + ' <b>Set complet (8) : ' + GU.bru.n + '</b> · ' + GU.bru.d + '</div></div>'; document.body.appendChild(d); });
 await pg.screenshot({ path:'/tmp/set8_' + w + '.png' }); console.log(w, er); await br.close(); })();
