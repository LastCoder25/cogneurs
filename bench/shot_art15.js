const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:390, height:700 }, deviceScaleFactor:2 }); const er = []; pg.on('pageerror', e => er.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1800); await pg.evaluate(() => { ovEl.hidden = true; });
 const ids = ['v_w_cloche1','v_w_cloche2','v_w_cloche3','poele','v_w_poulet1','v_w_poulet2','v_w_poulet3','v_w_poulet4','v_w_fleau1','v_w_fleau3','v_w_fleau4','fleau'];
 const r = await pg.evaluate(ids => { document.body.insertAdjacentHTML('afterbegin', '<div id="pl" style="position:fixed;inset:0;z-index:999;background:#2a1a10;display:grid;grid-template-columns:repeat(4,1fr);gap:6px;padding:8px;font:12px sans-serif;color:#fff">' + ids.map(i => `<div style="text-align:center"><div style="height:110px;display:grid;place-items:center"><img src="${wthumb(i)}" style="width:96px;height:96px;object-fit:contain"></div>${i}<br>${wthOwn(i)}</div>`).join('') + '</div>'); return ids.map(i => [i, wthOwn(i)]); }, ids);
 await pg.waitForTimeout(300); await pg.screenshot({ path:'/tmp/art15.png' }); console.log(JSON.stringify(r), er); await br.close(); })();
