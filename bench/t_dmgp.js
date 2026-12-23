const { chromium } = require('playwright'); const path = require('path');
(async () => { const br = await chromium.launch(); const er = [];
 const pg = await br.newPage({ viewport:{ width:326, height:780 } }); pg.on('pageerror', e => er.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + path.join(__dirname, '..', 'index.html')); await pg.waitForTimeout(1200);
 await pg.addScriptTag({ path: path.join(__dirname, 'lib.js') });
 const o = await pg.evaluate(() => { const out = {}; for (const L of [10, 30, 60]) { const b = __B.player(L, 'hasard');
   const pets = Object.keys(SK).filter(isPet).slice(0, 4).map(id => { const d = dmgSplit(b, { t:'sk', id, lv:1 }); return id + ':' + (d ? d.base + '+' + d.bonus : 'null'); });
   const ev = []; for (let i = 0; i < 40 && ev.length < 3; i++) { const e = (typeof evoLoot === 'function') ? evoLoot(b, L) : null; if (e) { const d = dmgSplit(b, { t:'wev', id:e.id, q:e.q, l:e.l }); ev.push(e.id + ':' + (d ? d.base + '+' + d.bonus : 'null')); } }
   const h = cardHtml(b, { t:'sk', id:Object.keys(SK).filter(isPet)[0], lv:1 }, 0);
   out[L] = { pets, ev, html:/dmgp/.test(h) }; } return out; });
 console.log(JSON.stringify(o), er); await br.close(); })();
