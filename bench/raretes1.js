// étape 1 : lancers par carte/combat (A) et gain de victoires par rareté avec sac + recharge par rareté (C)
const { chromium } = require('playwright');
const [,, mode = 'A', L = '40', lives = '8'] = process.argv;
(async () => { const br = await chromium.launch(); const pg = await br.newPage(); const er = []; pg.on('pageerror', e => er.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 const res = await pg.evaluate(({ mode, L, lives }) => { window.__DEVP = 1; L = +L; lives = +lives; const out = {};
  const BASE = ['feu', 'givre', 'eclair', 'poison', 'meteore', 'bombe', 'tornade'];
  if (mode === 'A') { for (const prof of ['hasard', 'sorts2', 'armes2']) { let combats = 0, acts = 0, casts = 0, tech = 0, actCards = 0; const per = {};
    for (let v = 0; v < lives; v++) { Math.random = seeded(hash('p' + v + prof)); const b = __B.player(L, prof); const nAct = (b.sk || []).filter(k => typeof isAct === 'function' ? isAct(k) : false).length;
     for (let k = 0; k < 6; k++) { Math.random = seeded(hash('r' + v + k)); const f = makeRival(L, 'humain'); const ev = simulate(b, f); combats++; actCards += Math.min(nAct, 10);
      for (const e of ev) { if (e.k === 'end') break; if (e.a !== 0) continue; if (e.sp) { casts++; per[e.sp] = (per[e.sp] || 0) + 1; acts++; } else if (e.k === 'wt') { tech++; acts++; } else if (e.k === 'melee') acts++; } } }
    out[prof] = { combats, actionsParCombat: +(acts / combats).toFixed(1), sortsParCombat: +(casts / combats).toFixed(2), techParCombat: +(tech / combats).toFixed(2), cartesActivesMoy: +(actCards / combats).toFixed(1), lancersParCartePar_combat: +(casts / Math.max(1, actCards)).toFixed(2) }; } return out; }
  // C : deck de 7 sorts de base, tous à la rareté q ; rivaux calibrés 50 % sur le deck q0
  const mk = v => { Math.random = seeded(hash('p' + v)); const b = __B.player(L, 'sorts2'); b.sq = {}; b.sk = b.sk.filter(k => !(SK[k] && SK[k].k === 'Sort' && !BASE.includes(k))); for (const id of BASE) { if (!b.sk.includes(id)) b.sk.push(id); } b.sa = BASE.slice(); return b; };
  const cds = { none: [0, 0, 0, 0, 0], rar: [0, 0, 1, 2, 3] }; const bs = []; for (let v = 0; v < lives; v++) { const b = mk(v); Math.random = seeded(hash('c' + v)); const R = []; for (let k = 0; k < 6; k++) { Math.random = seeded(hash('r' + v + k)); R.push(makeRival(L, 'humain')); } for (const id of BASE) b.sq[id] = 0; bs.push({ b, RC: R.map(r => calibrate(b, r, 0.5)) }); }
  const run = (qs, cdk) => { for (const k in SCDX) delete SCDX[k]; let w = 0, n = 0, casts = {}, cb = 0; for (const { b, RC } of bs) { BASE.forEach((id, i) => { b.sq[id] = qs[i % qs.length]; SCDX[id] = cds[cdk][b.sq[id]]; }); for (const r of RC) for (let k = 0; k < 8; k++) { Math.random = seeded(hash('a' + n)); const ev = simulate(b, r); w += ev.at(-1).win === 0 ? 1 : 0; n++; cb++; for (const e of ev) { if (e.a === 0 && e.q != null && (BASE.includes(e.sp) || e.sp == null) && ['bomb','fire','bolt','ice','tornado','meteor','tox','poison'].includes(e.k)) { casts[e.q] = (casts[e.q] || 0) + 1; } } } } const o = { win: +(100 * w / n).toFixed(1) }; for (const q in casts) o['lancersQ' + q] = +(casts[q] / cb).toFixed(2); return o; };
  for (const [nm, qs, cdk] of [['tous q0', [0], 'none'], ['tous q1', [1], 'none'], ['tous q2', [2], 'none'], ['tous q3', [3], 'none'], ['tous q4', [4], 'none'], ['tous q2 + recharge rar', [2], 'rar'], ['tous q4 + recharge rar', [4], 'rar'], ['mix 0..4 sans recharge', [0, 1, 2, 3, 4, 0, 1], 'none'], ['mix 0..4 + recharge rar', [0, 1, 2, 3, 4, 0, 1], 'rar']]) out[nm] = run(qs, cdk);
  return out; }, { mode, L, lives });
 console.log(mode, 'niv', L, JSON.stringify(res, null, 0), er.length ? er : ''); await br.close(); })();
