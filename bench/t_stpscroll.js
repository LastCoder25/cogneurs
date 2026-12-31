// points de stats : montée de niveau (hub 3 tuiles + barre de navigation), répartition, migration, fiche ; captures LxW
const { chromium } = require('playwright'); const W = +(process.argv[2] || 390), D = process.argv[3] || '/tmp/stp';
(async () => { require('fs').mkdirSync(D, { recursive:true }); const br = await chromium.launch(); const er = []; const pg = await br.newPage({ viewport:{ width:W, height:480 }, deviceScaleFactor:2 }); pg.on('pageerror', e => er.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1200); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 const wait = ms => new Promise(r => setTimeout(r, ms));
 const o = await pg.evaluate(async () => { ovEl.hidden = true; const r = {}; const b = __B.player(10, 'hasard'); delete b.stp; st.roster.length = 0; st.roster.push(b); cur = 0;
  r.pend0 = stpPend(b); r.stp0 = JSON.stringify(b.stp); r.spent0 = stpSpent(b); r.tot0 = stpTotal(b);
  const e0 = eff(b); b.lvl++; const lv0 = b.lvl - 1; lvGrow(b, lv0); b.pending = levelChoices(b, 3); r.pendAfter = stpPend(b);
  hubS = { b, ups:1, top:'<h2 id="ovt">Test</h2>', bkH:'', renH:'', achH:'', loot:null, due:false, lootDone:false, cards:[], r:{} }; hubShow(); await new Promise(q => setTimeout(q, 300));
  r.tiles = [...document.querySelectorAll('.ftile')].map(x => x.id); r.next = document.getElementById('tnext').disabled; return r; });
 const o2 = await pg.evaluate(async () => { document.getElementById('tst').click(); await new Promise(q => setTimeout(q, 300)); ovEl.scrollTop = 150; const s0 = ovEl.scrollTop; document.querySelector('[data-sp="mag"]').click(); await new Promise(q => setTimeout(q, 200)); return [s0, ovEl.scrollTop, ovEl.scrollHeight, ovEl.clientHeight]; });
 console.log(JSON.stringify(o2)); await br.close(); })();