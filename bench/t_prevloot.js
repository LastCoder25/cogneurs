// D3 : aperçu du butin avant le choix de la carte ; le butin final = l'aperçu
const { chromium } = require('playwright'); const W = +(process.argv[2] || 390);
(async () => { const br = await chromium.launch(); const er = []; const pg = await br.newPage({ viewport:{ width:W, height:800 }, deviceScaleFactor:2 }); pg.on('pageerror', e => er.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1200); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 const o = await pg.evaluate(async () => { ovEl.hidden = true; const b = __B.player(10, 'hasard'); st.roster.length = 0; st.roster.push(b); cur = 0;
  b.lvl++; lvGrow(b, b.lvl - 1); b.pending = levelChoices(b, 3);
  lootDueG = { b, foe:{ lvl:12 } }; hubS = { b, ups:1, top:'<h2 id="ovt">Test</h2>', bkH:'', renH:'', achH:'', loot:null, due:true, lootDone:false, cards:[], r:{} }; hubShow(); await new Promise(q => setTimeout(q, 300));
  const r = {}; r.pre = hubS.pre ? hubS.pre.length : null; r.txt = (document.querySelector('#tlt small') || {}).textContent;
  const ids = (hubS.pre || []).map(d => lootNm(d)); b.pending = null; hubShow(); await new Promise(q => setTimeout(q, 300));
  r.loot = (hubS.loot || []).map(x => x.d && lootNm(x.d)).filter(Boolean); r.same = JSON.stringify(ids) === JSON.stringify(r.loot); r.ids = ids; return r; });
 console.log(JSON.stringify(o), er); await pg.screenshot({ path:'/tmp/prevloot.png' }); await br.close(); })();
