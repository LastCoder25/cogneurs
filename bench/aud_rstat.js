// Stats finales d'un rival (répartition auto) contre un joueur (Auto dépensé) : PV, Force, Agilité, Vitesse, Magie par niveau
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(), pg = await br.newPage(), er = []; pg.on('pageerror', e => er.push(String(e))); await pg.route(/^(?!file:)/, r => r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:'/home/user/cogneurs/bench/lib.js' });
 const o = await pg.evaluate(() => { window.__DEVP = 1; const avg = a => +(a.reduce((x, y) => x + y, 0)/a.length).toFixed(1), res = {};
  const E = b => { const e = eff(b); return { hp:e.hp, str:e.str*10, agi:e.agi*10, spd:e.spd*10, mag:e.mag*10 }; }, sum = A => { const r = {}; for (const k of ['hp', 'str', 'agi', 'spd', 'mag']) r[k] = Math.round(avg(A.map(x => x[k]))); return r; };
  for (const L of [5, 12, 30, 60]) { const P = [], R = []; for (let i = 0; i < 15; i++) { const b = __B.player(L, ['hasard', 'armes2', 'sorts2', 'tank', 'familiers2'][i % 5]); st.roster.push(b); try { stpMig(b); b.stp = {}; const d = stpDist(b, stpTotal(b)); for (const k of STP.K) b.stp[k] = d[k]; P.push(E(b)); } finally { st.roster.splice(st.roster.indexOf(b), 1); } R.push(E(makeRival(L, 'humain', 0))); } res[L] = { joueur:sum(P), rival:sum(R) }; }
  return res; });
 for (const L in o) { console.log('niv. ' + L); for (const w in o[L]) console.log('  ' + w.padEnd(7), JSON.stringify(o[L][w])); } console.log(er.slice(0, 3)); await br.close(); })();
