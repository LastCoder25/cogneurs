// variété des sorts utilisés + victoires selon TURN.pw / TURN.rest : node varwin.js L vies seed profil
const { chromium } = require('playwright');
const [,, L, lives, seed, prof = 'sorts2'] = process.argv;
(async () => { const br = await chromium.launch(); const pg = await br.newPage();
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 const res = await pg.evaluate(({ L, lives, seed, prof }) => { window.__DEVP = 1; Math.random = seeded(hash('r' + seed)); const R = []; for (let i = 0; i < 20; i++) R.push(makeRival(+L, 'humain'));
  const bs = []; for (let v = 0; v < +lives; v++) { Math.random = seeded(hash('p' + v + seed)); const b = __B.player(+L, prof); Math.random = seeded(hash('c' + v)); bs.push({ b, RC: R.slice(0, 6).map(r => calibrate(b, r, 0.5)) }); }
  const C = [[8,1],[4,1],[3,1],[2,1],[1,1],[4,3],[2,3],[1,3]];
  const out = {};
  for (const [pw, rest] of C) { TURN.pw = pw; TURN.rest = rest; TURN.restE = rest + 1; let w = 0, n = 0, cast = 0, dist = 0, top = 0, melee = 0, uk = 0, low = 0, tl = 0, ns = 0;
   for (const { b, RC } of bs) { const eq = new Set(actEquipped(b)); const life = {}; for (const r of RC) for (let k = 0; k < 5; k++) { Math.random = seeded(hash('a' + n)); const ev = simulate(b, r); w += ev.at(-1).win === 0 ? 1 : 0; n++;
     const cnt = {}; let c = 0; for (const e of ev) { if (e.a !== 0) continue; if (e.k === 'melee') melee++; else if (e.sp && eq.has(e.sp)) { cnt[e.sp] = (cnt[e.sp] || 0) + 1; life[e.sp] = (life[e.sp] || 0) + 1; c++; } }
     cast += c; dist += Object.keys(cnt).length; top += c ? Math.max(...Object.values(cnt)) : 0; }
    const sp = b.sk.filter(x => SPELL1.includes(x) && isAct(x) && eq.has(x)), tt = Object.values(life).reduce((a, v) => a + v, 0) || 1; const ord = sp.map(x => life[x] || 0).sort((a, b) => b - a); uk += sp.filter(x => (life[x] || 0)/tt >= 0.05).length; low += ord.slice(3).reduce((a, v) => a + v, 0)/tt; ns++; }
   out['pw' + pw + '/cd' + (rest + 1)] = { vic: +(100*w/n).toFixed(1), sortsParCombat: +(cast/n).toFixed(1), differents: +(dist/n).toFixed(2), partDuTop: Math.round(100*top/Math.max(1, cast)), coupsArme: +(melee/n).toFixed(1), sortsUtilises5pc: +(uk/ns).toFixed(1), partDesSortsHorsTop3: Math.round(100*low/ns) }; }
  TURN.pw = 8; TURN.rest = 1; TURN.restE = 2; return out; }, { L, lives, seed, prof });
 console.log(L, prof); for (const k in res) console.log(k.padEnd(10), JSON.stringify(res[k])); await br.close(); })();
