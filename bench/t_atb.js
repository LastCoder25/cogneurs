// 2e puits d'éclats : achat de jetons 🧭/🤝 à la Forge (prix croissant, plafond du jour, tampon). Aucun réseau.
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(), out = process.argv[2] || '.', errs = []; let bad = 0;
 for (const W of [326, 360, 390]) { const pg = await br.newPage({ viewport:{ width:W, height:780 } }); pg.on('pageerror', e => errs.push(String(e.stack||e).slice(0,400)));
  await pg.route(/^(?!file:)/, r => r.abort());
  await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:__dirname + '/lib.js' });
  const r = await pg.evaluate(() => { Math.random = seeded(hash('atb')); window.__DEVP = 1; const b = __B.player(30, 'hasard'); b.name = 'Brakka'; b.rivals = [makeRival(30, 'humain')]; st.roster.push(b); try { closeOv(); } catch (_) {} busy = false;
   const res = {}; b.sh = 500; st.atk = { s:{ n:0, t:Date.now() }, d:{ n:3, t:null } };
   const sh0 = b.sh, p1 = atbBuy(b, 's'), p2 = atbBuy(b, 's'), p3 = atbBuy(b, 's'); res.s = [p1 && p1.cost, p2 && p2.cost, !!p3, atkN('s'), sh0 - b.sh];
   const q1 = atbBuy(b, 'd'), q2 = atbBuy(b, 'd'); res.d = [q1 && q1.cost, q2 && q2.cost, atkN('d')]; // 3 -> 5 (tampon), puis plein
   const q3 = atbBuy(b, 'd'); res.dfull = !q3;
   st.atb.d = '2000-01-01'; atkUse('d', 3); const q4 = atbBuy(b, 'd'); res.nextday = !!q4 && atbDay().t === 1;
   b.sh = 5; res.poor = atbBuy(b, 'd') === null; res.base = [1, 15, 30, 60, 90].map(atbBase);
   const bad = (res.s[4] !== res.s[0] + res.s[1] || res.s[2] || res.s[3] !== 2 || res.d[2] !== 5 || !res.dfull || !res.nextday || !res.poor) ? 1 : 0;
   b.sh = 200; st.atb = { d:today(), s:0, t:0 }; st.atk = { s:{ n:1, t:Date.now() }, d:{ n:3, t:null } }; frgOpen(b, () => {}); return { res, bad }; });
  console.log(W, JSON.stringify(r)); bad += r.bad; await pg.waitForTimeout(300); await pg.screenshot({ path:out + '/atb_' + W + '.png' });
  const ov = await pg.evaluate(() => document.documentElement.scrollWidth - innerWidth); console.log('débordement', ov);
  await pg.click('[data-atb="s"]'); await pg.waitForTimeout(400); await pg.screenshot({ path:out + '/atb2_' + W + '.png' }); await pg.close(); }
 console.log('erreurs', errs.slice(0, 5), 'bad', bad); await br.close(); process.exit(errs.length || bad ? 1 : 0); })();
