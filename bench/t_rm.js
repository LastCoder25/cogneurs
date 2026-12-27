const { chromium } = require('playwright'); const path = require('path');
(async () => { const br = await chromium.launch(); const er = []; const pg = await br.newPage({ viewport:{ width:326, height:800 } }); pg.on('pageerror', e => er.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + path.join(__dirname, '..', 'index.html')); await pg.waitForTimeout(1200); await pg.addScriptTag({ path: path.join(__dirname, 'lib.js') });
 const o = await pg.evaluate(async () => { ovEl.hidden = true; const b = __B.player(30, 'hasard'); st.roster.push(b); st.sh = 1000; const r = {}; const id = b.sk.find(i => rmOk(b, i)); r.id = id; r.c1 = rmCost(b, id); const n0 = b.sk.length; r.paid = rmDo(b, id); r.c2 = rmCost(b, b.sk.find(i => rmOk(b, i))); r.n = [n0, b.sk.length]; r.sh = b.sh; r.nopot = rmOk(b, 'potion'); r.noact = rmOk(b, b.sk.find(i => isAct(i)));
  skillsAll(b); await new Promise(q => setTimeout(q, 300)); r.btn = document.querySelectorAll('[data-rm]').length; return r; });
 console.log(JSON.stringify(o), er); await br.close(); })();
