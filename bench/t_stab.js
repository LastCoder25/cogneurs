// stabilité du duel : toutes races x profils x niveaux ; invariants du moteur (déterminisme, NaN, PV, fin, durée, événements)
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(), pg = await br.newPage(), errs = []; pg.on('pageerror', e => errs.push(String(e))); await pg.route(/^(?!file:)/, r => r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:'/home/user/cogneurs/bench/lib.js' });
 const N = +(process.env.N || 3);
 const out = await pg.evaluate((N) => { const bad = {}, add = (k, m) => { (bad[k] = bad[k] || []).length < 4 && bad[k].push(m); }; let n = 0, tot = 0, long = 0, tos = 0, dbl = 0, maxEv = 0;
  const num = (v) => typeof v === 'number' && isFinite(v);
  for (const race of ['humain', 'robot', 'squelette', 'orc', 'golem', 'elem']) for (const pr of ['hasard', 'armes', 'sorts', 'tank', 'familiers']) for (const L of [1, 3, 8, 15, 30, 60, 90]) for (let v = 0; v < N; v++) {
   try { window.__RACE = race; Math.random = seeded(hash('s' + race + pr + L + v)); const b = __B.player(L, pr), r = makeRival(L + (v % 3), race === 'humain' ? 'humain' : race); const tag = `${race}/${pr}/${L}/${v}`;
    Math.random = seeded(hash('x' + tag)); const e1 = simulate(b, r); Math.random = seeded(hash('x' + tag)); const e2 = simulate(b, r); n++;
    if (JSON.stringify(e1) !== JSON.stringify(e2)) add('nondet', tag);
    const end = e1.at(-1); tot += e1.length; maxEv = Math.max(maxEv, e1.length); if (e1.length > 400) long++;
    if (!end || end.k !== 'end') add('noend', tag + ' ' + (end && end.k)); else { if (end.win !== 0 && end.win !== 1) add('winval', tag + ' ' + end.win); if (end.to) tos++; if (end.dbl) dbl++; }
    let a0 = null, d0 = null;
    const MX = [eff(b).hp, eff(r).hp]; let ended = false;
    for (let i = 0; i < e1.length; i++) { const e = e1[i]; if (ended) add('afterend', tag); if (e.k === 'end') ended = true;
     const chk = (x, p) => { if (typeof x === 'number') { if (!isFinite(x)) add('nan', tag + ' ' + e.k + p); } else if (Array.isArray(x)) x.forEach((y, j) => chk(y, p + '[' + j + ']')); };
     for (const k in e) chk(e[k], '.' + k);
     if (e.hp) for (let j = 0; j < 2; j++) { if (e.hp[j] < 0) add('hpneg', tag + ' ' + e.k); const mx = MX[j]; if (mx && e.hp[j] > mx + 1) add('hpmax', tag + ' ' + e.hp[j] + '>' + mx); }
     if (typeof e.dmg === 'number' && e.dmg < 0) add('dmgneg', tag + ' ' + e.k);
     if (e.uc) for (const u of e.uc) if (u > 100 || u < -1) add('uc', tag + ' ' + u); }
    if (!ended) add('noend2', tag);
   } catch (er) { add('throw', `${race}/${pr}/${L}: ${er && er.message}`); } }
  return { n, moy: Math.round(tot/n), maxEv, long, tos, dbl, bad }; }, N);
 console.log(JSON.stringify(out)); console.log('erreurs', JSON.stringify(errs)); await br.close(); })();
