const { chromium } = require('playwright'); const path = require('path');
(async () => { const br = await chromium.launch(); const er = [];
 for (const w of [326, 360, 390]) { const pg = await br.newPage({ viewport:{ width:w, height:780 }, deviceScaleFactor:2 }); pg.on('pageerror', e => er.push(String(e)));
  await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await pg.goto('file://' + path.join(__dirname, '..', 'index.html')); await pg.waitForTimeout(1200); await pg.addScriptTag({ path: path.join(__dirname, 'lib.js') });
  await pg.evaluate(() => { ovEl.hidden = true; const b = __B.player(30, 'hasard'); b.name = 'Zed'; xcApply(b, 'tank:rempart'); const S = XSTY.tank.find(y => y.id === 'rempart'); b.xs = ['garde', 'provoc', 'defi']; b.sk.push('pierre'); EXP.cur = { mix:0 }; expChoose(3, expOffs(b, 0), b, '', () => {}, ''); });
  await pg.waitForTimeout(900); await pg.screenshot({ path:'/tmp/sty_' + w + '.png' }); await pg.close(); }
 console.log(er); await br.close(); })();
