// hybride (moitié Force, moitié Magie) avec sorts hybrides, contre guerrier armes2 / mage sorts2 de même niveau : victoires contre 8 rivaux bruts
const { chromium } = require('playwright'); const [,, L = '30', lives = '8', NH = '5'] = process.argv;
(async () => { const br = await chromium.launch(), pg = await br.newPage(), er = []; pg.on('pageerror', e => er.push(String(e))); await pg.route(/^(?!file:)/, r => r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:'/home/user/cogneurs/bench/lib.js' });
 const res = await pg.evaluate(({ L, lives, NH, CFG }) => { window.__DEVP = 1; if (CFG) (0, eval)(CFG); Math.random = seeded(hash('rv')); const R = []; for (let i = 0; i < 8; i++) R.push(makeRival(+L, 'humain'));
  const wr = c => { let w = 0, n = 0; for (const rv of R) for (let t = 0; t < 3; t++) { Math.random = seeded(hash('d' + n)); w += simulate(c, rv).at(-1).win === 0 ? 1 : 0; n++; } return 100*w/n; };
  const alloc = { spec_f:{ str:0.7, hp:0.2, spd:0.1 }, spec_m:{ mag:0.7, hp:0.2, spd:0.1 }, hyb:{ str:0.35, mag:0.35, hp:0.2, spd:0.1 } };
  const setStp = (c, a) => { const T = stpTotal(c), p = {}; let n = 0; for (const k of STP.K) { p[k] = Math.round(T*(a[k] || 0)); n += p[k]; } p[Object.keys(a)[0]] += T - n; c.stp = p; };
  const hyb = ['sp_hy_lamef', 'sp_hy_foudre', 'sp_hy_garde', 'sp_hy_pacte', 'sp_hy_jugement', 'sp_hy_charge', 'sp_hy_tempete'].slice(0, +NH);
  const out = { spec_f:[], spec_m:[], hyb_sans:[], hyb_avec:[] };
  for (let v = 0; v < +lives; v++) {
   for (const [key, pr, al] of [['spec_f', 'armes2', 'spec_f'], ['spec_m', 'sorts2', 'spec_m'], ['hyb_sans', 'hasard', 'hyb'], ['hyb_avec', 'hasard', 'hyb']]) { Math.random = seeded(hash('g' + pr + v)); const g = __B.player(+L, pr); delete g.stp; st.roster.length = 0; st.roster.push(g); setStp(g, alloc[al]);
    if (key === 'hyb_avec') g.sk = g.sk.filter(k => !(SPELL1.includes(k) && SK[k].k === 'Sort' && !WT[k])).concat(hyb), delete g.sa; // jeu de sorts remplacé par des hybrides (+ techniques et passifs du profil)
    if (key === 'hyb_avec' && v === 0) window.__dbg = [g.sk.filter(k => /hy_/.test(k)).length, actEquipped(g).filter(k => /hy_/.test(k)).length, g.sa && g.sa.length]; out[key].push(wr(g)); } }
  const m = a => +(a.reduce((s, x) => s + x, 0)/a.length).toFixed(1); window.__raw = JSON.stringify(out); return Object.assign({ dbg:window.__dbg, raw:window.__raw }, Object.fromEntries(Object.entries(out).map(([k, v]) => [k, m(v)]))); }, { L, lives, NH, CFG:process.env.CFG || '' });
 console.log('niv', L, 'hybrides', NH, JSON.stringify(res), er); await br.close(); })();
