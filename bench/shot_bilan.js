const { chromium } = require('playwright'); const w = +process.argv[2] || 326;
(async () => { const br = await chromium.launch(), er = []; const pg = await br.newPage({ viewport:{ width:w, height:800 } }); pg.on('pageerror', e => er.push(String(e)));
 await pg.route(/^(?!file:)/, r => r.abort()); await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1800); await pg.evaluate(() => { ovEl.hidden = true; });
 await pg.evaluate(() => { const a = newFighter('Brakka', 'm'), c = newFighter('Mira', 'f'); a.lvl = 22; c.lvl = 18; a.fights = 0; c.fights = 0; st.roster.push(a, c); cur = 0;
  apLast = { k:14, rec:new Map([[a, { b:a, w:9, l:2, xp:120, lvl0:20 }], [c, { b:c, w:3, l:0, xp:40, lvl0:18 }]]) };
  LOOTSUM = new Map([[a, { n:5, equip:2, chest:3, pend:0, blocked:0, evn:0, evu:0, evs:0, rc:12, rcs:96, arw:7 }], [c, { n:1, equip:0, chest:1, pend:0, blocked:0, evn:0, evu:0, evs:0, rc:2, rcs:16, arw:2 }]]); apBilan(); });
 await pg.waitForTimeout(800); await pg.screenshot({ path:'/tmp/bilan_' + w + '.png' });
 await pg.evaluate(() => { const o = document.querySelector('#ovc') || ovc; const t = o.querySelector('.ltbil'); if (t) t.scrollIntoView(); }); await pg.waitForTimeout(300); await pg.screenshot({ path:'/tmp/bilan2_' + w + '.png' });
 console.log('erreurs', er); await br.close(); })();
