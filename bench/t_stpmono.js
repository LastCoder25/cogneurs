// points de stats : une seule stat est-elle optimale ? Répartitions testées pour un guerrier (armes2) et un mage (sorts2) : victoires contre 8 rivaux bruts
const { chromium } = require('playwright'); const [,, L = '30', lives = '8', RO = '0'] = process.argv;
(async () => { const br = await chromium.launch(), pg = await br.newPage(), er = []; pg.on('pageerror', e => er.push(String(e))); await pg.route(/^(?!file:)/, r => r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:'/home/user/cogneurs/bench/lib.js' });
 const res = await pg.evaluate(({ L, lives, RO, RO0 }) => { window.__DEVP = 1; window.__PR = (RO0 || '').split(',').filter(Boolean).length ? RO0.split(',') : null; const out = {};
  Math.random = seeded(hash('rv')); const R = []; for (let i = 0; i < 8; i++) R.push(makeRival(+L + (+RO), 'humain'));
  const A = { tout_force:{ str:1 }, tout_magie:{ mag:1 }, tout_vie:{ hp:1 }, tout_agi:{ agi:1 }, tout_vit:{ spd:1 }, F_70_30:{ str:0.5, hp:0.3, agi:0.1, spd:0.1 }, M_70_30:{ mag:0.5, hp:0.3, agi:0.1, spd:0.1 }, equilibre:{ str:0.2, mag:0.2, hp:0.2, agi:0.2, spd:0.2 }, hybride:{ str:0.35, mag:0.35, hp:0.2, spd:0.1 }, hyb_force:{ str:0.45, mag:0.25, hp:0.2, spd:0.1 }, auto:null };
  const wr = c => { let w = 0, n = 0; for (const rv of R) for (let t = 0; t < 3; t++) { Math.random = seeded(hash('d' + n)); w += simulate(c, rv).at(-1).win === 0 ? 1 : 0; n++; } return 100*w/n; };
  for (const pr of (window.__PR || ['armes2', 'sorts2'])) { const o = {}; for (const a in A) o[a] = []; for (let v = 0; v < +lives; v++) { Math.random = seeded(hash('g' + pr + v)); const g = __B.player(+L, pr); delete g.stp; st.roster.length = 0; st.roster.push(g); const T = stpTotal(g);
    for (const a in A) { const c = Object.assign(Object.create(Object.getPrototypeOf(g)), g); if (A[a]) { const p = {}; let n = 0; for (const k of STP.K) { p[k] = Math.round(T*(A[a][k] || 0)); n += p[k]; } const kk = Object.keys(A[a])[0]; p[kk] += T - n; c.stp = p; } else { c.stp = {}; const d = stpDist(c, T); c.stp = d; } st.roster[0] = c; o[a].push(wr(c)); } }
   out[pr] = Object.fromEntries(Object.entries(o).map(([a, v]) => [a, +(v.reduce((s, x) => s + x, 0)/v.length).toFixed(1)])); }
  return out; }, { L, lives, RO, RO0:process.env.PR || '' });
 console.log('niv', L, JSON.stringify(res), er); await br.close(); })();
