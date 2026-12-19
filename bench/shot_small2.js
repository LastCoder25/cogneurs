const { chromium } = require('playwright'); const w = +process.argv[2] || 390;
(async () => { const br = await chromium.launch(); const pg = await br.newPage({ viewport:{ width:w, height:900 } }); const er = []; pg.on('pageerror', e => er.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1800); await pg.evaluate(() => { ovEl.hidden = true; });
 await pg.evaluate(() => { const b = newFighter('Brakka', 'm'); b.lvl = 14; st.roster.push(b); cur = st.roster.length - 1; b.gear = {};
  const mk = (k, s) => { const it = gearMake(b, 12, 5); it.set = k; it.s = s; it.l = 12; gearFill(it, b); return it; };
  for (const s of ['head', 'chest', 'neck']) b.gear[s] = mk('vei', s); b.gear.feet = mk('mil', 'feet'); b.gear.arms = mk('mil', 'arms'); b.gear.legs = mk('mil', 'legs');
  const o = mk('mil', 'neck'); o.s = 'chest'; b.lt = [{ t:'g', it:o }]; document.body.insertAdjacentHTML('beforeend', '<div id="zz" style="position:fixed;inset:0;overflow:auto;background:#1a120a;padding:8px;z-index:99999;color:#eee">' + gsBlock(b.gear.head, b, true) + '<hr>' + gsBlock(b.gear.feet, b, true) + '</div>'); });
 await pg.waitForTimeout(500); await pg.screenshot({ path:'/tmp/sm_blk_' + w + '.png' }); console.log(w, er); await br.close(); })();
