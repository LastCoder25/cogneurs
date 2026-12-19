const { chromium } = require('playwright'); const path = require('path');
(async () => { const br = await chromium.launch(); const er = [];
 for (const w of [326, 390]) { const pg = await br.newPage({ viewport:{ width:w, height:900 }, deviceScaleFactor:2 }); pg.on('pageerror', e => er.push(String(e)));
  await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await pg.goto('file://' + path.join(__dirname, '..', 'index.html')); await pg.waitForTimeout(1500); await pg.addScriptTag({ path: path.join(__dirname, 'lib.js') });
  await pg.evaluate(() => { ovEl.hidden = true; const b = __B.player(30, 'hasard'); b.name = 'Zed'; st.roster = [b]; st.xcx = { tank:99999 }; b.sk = b.sk.filter(k => k !== 'posture');
   const o = levelChoices(b, 3).filter(x => !(x.t === 'sk' && x.id === 'posture')).slice(0, 2); b.pending = [{ t:'sk', id:'posture', q:3 }].concat(o);
   document.body.insertAdjacentHTML('beforeend', '<div id="tt" style="position:relative;z-index:9999;background:#111;padding:6px">' + offersHtml(b) + '</div>'); });
  await pg.waitForTimeout(900); await pg.locator('#tt').screenshot({ path:'/tmp/post_' + w + '.png' }); await pg.close(); }
 console.log(er); await br.close(); })();
