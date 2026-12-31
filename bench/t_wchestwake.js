// technique d'une famille réveillée par une arme de la famille au coffre/râtelier (31/12)
const { chromium } = require('playwright'); const path = require('path');
(async () => { const br = await chromium.launch(); const pg = await br.newPage(); const er = []; pg.on('pageerror', e => er.push(String(e))); await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + path.join(__dirname, '..', 'index.html')); await pg.waitForTimeout(1500); await pg.addScriptTag({ path: path.join(__dirname, 'lib.js') });
 const o = await pg.evaluate(() => { const b = __B.player(30, 'hasard'); b.sk = b.sk.filter(k => !(SK[k] && SK[k].dmg && isWpn(k)) && !WT[k]); b.sk.push('marteau'); st.roster.push(b);
  const tr = Object.keys(WT).find(k => WT[k].fam === 'tr'); b.sk.push(tr); const o = {};
  o.sans = wtHas(b, tr); b.lt = [{ t:'w', e:{ id:'epee', q:1 } }]; o.coffre = wtHas(b, tr); b.lt = []; b.ar = [{ id:'epee' }]; o.ratelier = wtHas(b, tr); b.ar = [];
  b.lt = [{ t:'w', e:{ id:'epee' } }]; let n = 0; for (let i = 0; i < 10; i++) for (const e of simulate(b, makeRival(30))) if (e.k === 'wt' && e.a === 0 && e.tn === tr) n++; o.lances = n; o.dorm = actDormant(b, tr); return o; });
 console.log(JSON.stringify(o), er); await br.close(); })();
