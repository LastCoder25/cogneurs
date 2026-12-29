// points de stats : montée de niveau (hub 3 tuiles + barre de navigation), répartition, migration, fiche ; captures LxW
const { chromium } = require('playwright'); const W = +(process.argv[2] || 390), D = process.argv[3] || '/tmp/stp';
(async () => { require('fs').mkdirSync(D, { recursive:true }); const br = await chromium.launch(); const er = []; const pg = await br.newPage({ viewport:{ width:W, height:800 }, deviceScaleFactor:2 }); pg.on('pageerror', e => er.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1200); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 const wait = ms => new Promise(r => setTimeout(r, ms));
 const o = await pg.evaluate(async () => { ovEl.hidden = true; const r = {}; const b = __B.player(10, 'hasard'); delete b.stp; st.roster.length = 0; st.roster.push(b); cur = 0;
  r.pend0 = stpPend(b); r.stp0 = JSON.stringify(b.stp); r.spent0 = stpSpent(b); r.tot0 = stpTotal(b);
  const e0 = eff(b); b.lvl++; const lv0 = b.lvl - 1; lvGrow(b, lv0); b.pending = levelChoices(b, 3); r.pendAfter = stpPend(b);
  hubS = { b, ups:1, top:'<h2 id="ovt">Test</h2>', bkH:'', renH:'', achH:'', loot:null, due:false, lootDone:false, cards:[], r:{} }; hubShow(); await new Promise(q => setTimeout(q, 300));
  r.tiles = [...document.querySelectorAll('.ftile')].map(x => x.id); r.next = document.getElementById('tnext').disabled; return r; });
 await pg.screenshot({ path: D + '/hub_' + W + '.png' });
 const o2 = await pg.evaluate(async () => { const r = {}; document.getElementById('tst').click(); await new Promise(q => setTimeout(q, 300)); r.rows = document.querySelectorAll('.stpr').length; r.tabs = [...document.querySelectorAll('.hbt')].map(x => x.dataset.ht + (x.classList.contains('cur') ? '*' : '')).join(','); return r; });
 await pg.screenshot({ path: D + '/stats_' + W + '.png' });
 const o3 = await pg.evaluate(async () => { const r = {}; const b = me(); const eff0 = eff(b);
  document.querySelector('[data-sp="str"]').click(); await new Promise(q => setTimeout(q, 150)); document.querySelector('[data-sp="mag"]').click(); await new Promise(q => setTimeout(q, 150)); r.left = document.querySelector('.stpl').textContent; r.pendMid = stpPend(b);
  document.getElementById('stpok').click(); await new Promise(q => setTimeout(q, 300)); r.pendEnd = stpPend(b); r.stp = JSON.stringify(b.stp); r.str = [eff0.str, eff(b).str]; r.rest = document.getElementById('tnext').disabled; r.tiles = [...document.querySelectorAll('.ftile')].map(x => x.id + (x.classList.contains('done') ? '✔' : '')).join(','); 
  // barre de navigation depuis le choix de cartes
  document.getElementById('tlv').click(); await new Promise(q => setTimeout(q, 300)); r.cardsTabs = [...document.querySelectorAll('.hbt')].map(x => x.dataset.ht).join(','); r.strip = !!document.querySelector('.stpstrip'); return r; });
 await pg.screenshot({ path: D + '/cards_' + W + '.png' });
 const o4 = await pg.evaluate(async () => { const r = {}; document.querySelector('[data-ht="st"]').click(); await new Promise(q => setTimeout(q, 300)); r.back = !!document.querySelector('.stprows'); document.getElementById('stpok').click(); await new Promise(q => setTimeout(q, 300)); closeOv(); hubS = null;
  const b = me(); r.chip = stpChipHtml(b).length > 0; // migration d'un cogneur sans b.stp et reincarnation
  const c = __B.player(20, 'armes'); delete c.stp; st.roster.push(c); r.mig = [stpPend(c), stpSpent(c), stpTotal(c)]; const T = stpTot(c, c.stp); r.T = T; return r; });
 console.log(JSON.stringify([o, o2, o3, o4]), er); await br.close(); })();
