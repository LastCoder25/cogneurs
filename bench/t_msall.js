// gain de victoires de CHAQUE technique d'arme (arme canonique de sa famille en main), banc corrigé : niv., vies, graine
const { chromium } = require('playwright'); const [,, L = '30', lives = '12', fam = ''] = process.argv;
(async () => { const br = await chromium.launch(), pg = await br.newPage(), er = []; pg.on('pageerror', e => er.push(String(e))); await pg.route(/^(?!file:)/, r => r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:'/home/user/cogneurs/bench/lib.js' });
 const res = await pg.evaluate(({ L, lives, fam, ro, pre }) => { window.__DEVP = 1; window.__RO = +ro; window.__PRE = +pre; const W = { tr:'epee', co:'gourdin', pe:'trident', di:'arc', sp:'fleau' }; const out = {};
  Math.random = seeded(hash('rv')); const R = []; for (let i = 0; i < 8; i++) R.push(makeRival(Math.max(1, +L - (window.__RO || 0)), 'humain'));
  const wr = c => { let w = 0, n = 0; for (const rv of R) for (let t = 0; t < 3; t++) { Math.random = seeded(hash('d' + n)); w += simulate(c, rv).at(-1).win === 0 ? 1 : 0; n++; } return 100*w/n; };
  const MS = ['bond','ombre','filet','chaparde','rafale'];
  for (const f in W) { if (fam && fam !== f) continue; const ids = MS.filter(id => id==='rafale' ? f==='tr' : (MSKF[id]||[]).includes(f)); const base = [], gain = {};
   for (let v = 0; v < +lives; v++) { Math.random = seeded(hash('g' + f + v)); const g = __B.player(+L, 'armes2'); const c = Object.assign(Object.create(Object.getPrototypeOf(g)), g); c.sk = g.sk.filter(x => !WT[x] && !MS.includes(x) && !isWpn(x)); const WTf = Object.keys(WT).filter(i => WT[i].fam === f); c.sk.push(W[f]); c.wq = Object.assign({}, c.wq, { [W[f]]:2 }); const pre = WTf.slice().sort(() => Math.random() - 0.5).slice(0, +(window.__PRE || 0)); c.sk.push(...pre); c.sa = undefined; const b0 = wr(c); base.push(b0);
    for (const id of ids.filter(i => !pre.includes(i))) { const x = Object.assign(Object.create(Object.getPrototypeOf(c)), c); x.sk = [...c.sk, id]; x.sa = undefined; (gain[id] = gain[id] || []).push(wr(x) - b0); } }
   out[f] = { arme:W[f], base:+(base.reduce((a, b) => a + b, 0)/base.length).toFixed(1), g:Object.entries(gain).map(([id, a]) => [(SK[id] && SK[id].n || id) + '(r' + ((SK[id]||{}).rar) + ')', +(a.reduce((s, v) => s + v, 0)/a.length).toFixed(1)]).sort((p, q) => q[1] - p[1]) }; }
  return out; }, { L, lives, fam, ro: process.env.RO || 0, pre: process.env.PRE || 0 });
 for (const f in res) console.log(f, res[f].arme, 'socle', res[f].base, '%\n  ', res[f].g.map(r => r.join(' ')).join(' | ')); console.log('erreurs', JSON.stringify(er)); await br.close(); })();
