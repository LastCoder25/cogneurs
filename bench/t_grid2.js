const { chromium } = require('playwright');
const [,, L = '30', lives = '8', N = '8', cfg = ''] = process.argv;
(async () => { const br = await chromium.launch(); const pg = await br.newPage(); const er = []; pg.on('pageerror', e => er.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 const res = await pg.evaluate(({ L, lives, N, cfg }) => { window.__DEVP = 1; if (cfg) (0, eval)(cfg); const MS = ['bond','ombre','filet','chaparde','rafale']; const isM = id => !!WT[id] || MS.includes(id); const isS = id => SPELL1.includes(id) && !isM(id); const NN = +N;
  Math.random = seeded(hash('rv')); const R = []; for (let i = 0; i < 8; i++) R.push(makeRival(+L, 'humain'));
  const out = {}; for (const [name, baseProf] of [['socle guerrier (Force)', 'armes2'], ['socle mage (Magie)', 'sorts2']]) { const row = {};
   for (const r of [0, 0.2, 0.4, 0.5, 0.6, 0.8, 1]) { let w = 0, n = 0; const nw = Math.round(r*NN), ns = NN - nw;
    for (let v = 0; v < +lives; v++) { Math.random = seeded(hash('m' + v)); const m = __B.player(+L, 'sorts2'); Math.random = seeded(hash('g' + v)); const g = __B.player(+L, 'armes2'); const base = baseProf === 'armes2' ? g : m;
     const allW = Object.keys(WT).filter(x => wtHas(base, x)); { let q = 0; for (let i = allW.length - 1; i > 0; i--) { q = (q*9301 + 49297 + i) % 233280; const j = q % (i + 1); [allW[i], allW[j]] = [allW[j], allW[i]]; } } const pool = [...allW, ...g.sk.filter(isM), ...m.sk.filter(isM)].filter(x => !(WT[x] && typeof wtHas === 'function' && !wtHas(base, x)) && !(typeof actDormant === 'function' && actDormant(base, x))).filter((x, i, a) => a.indexOf(x) === i), sp = [...m.sk.filter(isS), ...g.sk.filter(isS)].filter((x, i, a) => a.indexOf(x) === i);
     const c = Object.assign(Object.create(Object.getPrototypeOf(base)), base); c.sk = [...base.sk.filter(x => !isM(x) && !isS(x)), ...pool.slice(0, nw), ...sp.slice(0, ns)]; c.sa = undefined; c.spA = undefined;
     for (const rv of R) for (let t = 0; t < 4; t++) { Math.random = seeded(hash('d' + n)); w += simulate(c, rv).at(-1).win === 0 ? 1 : 0; n++; } }
    row['martial ' + Math.round(r*100) + '%'] = +(100*w/n).toFixed(1); } out[name] = row; } return out; }, { L, lives, N, cfg });
 console.log('niv', L, JSON.stringify(res, null, 1), er); await br.close(); })();
