// 2e puits d'éclats : achat de jetons 🧭/🗺️ à la Forge (prix croissant, plafond du jour, tampon). Aucun réseau.
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(), out = process.argv[2] || '.', errs = []; let bad = 0;
 for (const W of [326, 360, 390]) { const pg = await br.newPage({ viewport:{ width:W, height:780 } }); pg.on('pageerror', e => errs.push(String(e.stack||e).slice(0,400)));
  await pg.route(/^(?!file:)/, r => r.abort());
  await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:__dirname + '/lib.js' });
  const r = await pg.evaluate(() => { Math.random = seeded(hash('atb')); window.__DEVP = 1; const b = __B.player(30, 'hasard'); b.name = 'Brakka'; b.rivals = [makeRival(30, 'humain')]; st.roster.push(b); try { closeOv(); } catch (_) {} busy = false;
   const res = {}; b.sh = 500; b.atk = { x:{ n:0, t:Date.now() }, t:{ n:1, t:null } };
   const sh0 = b.sh, p1 = atbBuy(b, 'x'), p2 = atbBuy(b, 'x'), p3 = atbBuy(b, 'x'); res.x = [p1 && p1.cost, p2 && p2.cost, !!p3, atkN('x', b), sh0 - b.sh]; // 0 -> 2, le 3e refusé (réserve pleine)
   const q1 = atbBuy(b, 't'), q2 = atbBuy(b, 't'); res.t = [q1 && q1.cost, !!q2, atkN('t', b)]; // 1 -> 2, puis plein
   b.atb.d = '2000-01-01'; atkUse('t', b, 2); const q4 = atbBuy(b, 't'); res.nextday = !!q4 && atbDay(b).t === 1;
   b.sh = 5; res.poor = atbBuy(b, 'x') === null; res.base = [1, 15, 30, 60, 90].map(atbBase);
   const o2 = __B.player(30, 'hasard'); res.indep = atkN('x', o2) === 1 && atkN('t', o2) === 1; // un autre cogneur garde ses propres jetons
   const bad = (res.x[4] !== res.x[0] + res.x[1] || res.x[2] || res.x[3] !== 2 || res.t[2] !== 2 || res.t[1] || !res.nextday || !res.poor || !res.indep) ? 1 : 0;
   b.sh = 200; b.atb = { d:today(), x:0, t:0 }; b.atk = { x:{ n:0, t:Date.now() }, t:{ n:1, t:null } }; frgOpen(b, () => {}); return { res, bad }; });
  console.log(W, JSON.stringify(r)); bad += r.bad; await pg.waitForTimeout(300); await pg.screenshot({ path:out + '/atb_' + W + '.png' });
  const ov = await pg.evaluate(() => document.documentElement.scrollWidth - innerWidth); console.log('débordement', ov);
  await pg.click('[data-atb="x"]'); await pg.waitForTimeout(400); await pg.screenshot({ path:out + '/atb2_' + W + '.png' }); await pg.close(); }
 console.log('erreurs', errs.slice(0, 5), 'bad', bad); await br.close(); process.exit(errs.length || bad ? 1 : 0); })();
