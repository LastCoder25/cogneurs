// Grand donjon (17/12) : clés, coffre, migration, rareté suivant le niveau. Aucun réseau.
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(), errs = []; const pg = await br.newPage({ viewport:{ width:360, height:780 } }); pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:__dirname + '/lib.js' });
 console.log(JSON.stringify(await pg.evaluate(() => { const o = {}, res = {};
  for (const lv of [8, 15, 30, 60]) { const b = __B.player(lv, 'hasard'); b.sh = 0; st.roster.push(b); const I = dunInfo(DUN[0], b); o['L' + lv] = [I.L, I.why, atkN('d', b)];
   const C = {}, T = {}; let ult = 0, n = 300;
   for (let i = 0; i < n; i++) { const taken = new Set(); const cats = shuf(DUNCAT.slice()); for (let j = 0; j < 3; j++) { const x = dunDrawG(b, I.L, taken, cats); if (x.id) taken.add(x.id); C[x.cat || x.t] = (C[x.cat || x.t] || 0) + 1; if (x.id && SK[x.id]) T[rarOf(x.id)] = (T[rarOf(x.id)] || 0) + 1; } }
   o['cat' + lv] = C; o['rar' + lv] = T; }
  // migration
  const m = __B.player(30, 'hasard'); m.dunMg = 6; m.dunP = { arme:3, comp:5, ult:2 }; m.dunSel = { comp:4 }; m.dunRe = { sort:2 }; m.inDun = { k:'bete', L:2 }; m.dunC = { ult:'x', comp:'x_humain_b01' }; st.roster.push(m); dunMigrate();
  o.mig = [m.dunMg, m.dunP, m.dunSel, m.dunRe, m.inDun && m.inDun.k, Object.keys(m.dunC)];
  return o; })), errs);
 console.log(JSON.stringify(await pg.evaluate(async () => { const b = st.roster[2]; let ult = 0, pity = 0, offs = []; b.lvl = 60; b.dunC = { comp:'x_humain_b01', sort:b.sk.find(k => SK[k] && SK[k].dun === 'sort') };
   const orig = window.openOv; let got = [];
   // coffre : compter les propositions d'ultime sur 600 coffres (sans interface)
   window.dunChestUi = (bb, dk, L, offers, eq) => { got.push(offers.map(o => o.t + (o.id && SK[o.id] && SK[o.id].ult ? 'U' : ''))); return Promise.resolve(null); };
   for (let i = 0; i < 600; i++) { await dunChest(b, DUN[0], 5); }
   const u = got.filter(g => g.some(t => /U$/.test(t))).length, sq = got.filter(g => g.includes('sq')).length, wq = got.filter(g => g.includes('wq')).length;
   return { n:got.length, ult:u, sq, wq, first:got.slice(0, 3) }; })), errs);
 await br.close(); })();
