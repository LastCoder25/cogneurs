// 20/12 : carte de classe « Posture de défi » : offres (niveau de classe -> rareté plafonnée), moteurs (duel + mêlée) et activations
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const pg = await br.newPage(); const errs = [];
 pg.on('pageerror', e => errs.push(String(e))); await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 const res = await pg.evaluate(() => { window.__DEVP = 1; const O = {};
  const xpFor = n => { let s = 0; for (let i = 1; i < n; i++) s += xcxNeed(i); return s; };
  for (const cl of [1, 4, 5, 6, 7, 9, 10]) for (const L of [8, 30, 60]) { st.xcx = { tank: xpFor(cl) }; let n = 0, tot = 0; const q = [0, 0, 0, 0, 0];
   for (let v = 0; v < 150; v++) { Math.random = seeded(hash('o' + cl + L + v)); const b = __B.player(L, 'hasard'); st.roster = [b]; b.sk = b.sk.filter(k => k !== 'posture');
    for (let k = 0; k < 4; k++) { const o = levelChoices(b, 3); tot++; for (const x of o) if (x.t === 'sk' && x.id === 'posture') { n++; q[x.q]++; } } }
   O['cl' + cl + '_L' + L] = { offres:n, sur:tot, q }; }
  // moteur : duel et mêlée, activations
  st.xcx = { tank: 99999 }; let act = 0, wins = 0, N = 0, mel = 0;
  for (let v = 0; v < 12; v++) { Math.random = seeded(hash('m' + v)); const b = __B.player(30, 'hasard'); b.sk.push('posture'); b.sq = { posture:2 }; const r = makeRival(30, 'humain');
   Math.random = seeded(hash('s' + v)); const ev = simulate(b, r); N++; wins += ev.at(-1).win === 0 ? 1 : 0; act += ev.filter(e => e.n === 'Posture de défi' || e.rx === 'Posture de défi' || JSON.stringify(e).includes('Posture')).length; }
  try { const A = [__B.player(30, 'hasard'), __B.player(30, 'hasard')], B2 = [makeRival(30, 'humain'), makeRival(30, 'humain')]; A[0].sk.push('posture'); const e = simulateMelee(A, B2); mel = e.length; } catch (x) { mel = 'ERR ' + x.message; }
  O.moteur = { duels:N, victoires:wins, annonces:act, melee_events:mel, up:[1, 2, 3].map(l => { const b = __B.player(30, 'hasard'); b.sk.push('posture'); b.sq = { posture:l }; return +upv(b, 'posture').toFixed(3); }) };
  return O; });
 console.log(JSON.stringify(res, null, 1)); console.log('erreurs', JSON.stringify(errs)); await br.close(); })();
