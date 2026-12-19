// part des éléments dans la vie perdue par le cogneur (delta de PV attribué à l'événement), par niveau ; rivaux calibrés 50 %
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const pg = await br.newPage(); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 const res = await pg.evaluate(() => { window.__DEVP = 1; const O = {};
  for (const L of [12, 30, 60]) { const S = { feu:0, givre:0, foudre:0, poison:0, physique:0, perdu:0 }, T = { geles:0, etourdis:0, filet:0 }, C = { feu:0, givre:0, foudre:0, poison:0 }; let n = 0, wins = 0;
   for (let v = 0; v < 16; v++) { Math.random = seeded(hash('e' + L + v)); const b = __B.player(L, 'hasard'); const r = calibrate(b, makeRival(L, 'humain'), 0.5);
    for (let k = 0; k < 6; k++) { Math.random = seeded(hash('f' + v + k)); const ev = simulate(b, r); n++; wins += ev.at(-1).win === 0 ? 1 : 0; let prev = maxHp(b), seen = new Set();
     for (const e of ev) { const hp = e.hp ? e.hp[0] : prev, d = Math.max(0, prev - hp); prev = hp;
      let el = 'physique'; if (e.k === 'burn' && e.t === 0) el = 'feu'; else if (e.k === 'tox' && e.t === 0) el = 'poison'; else if (e.k === 'react') el = ({ feu:'feu', givre:'givre', foudre:'foudre', poison:'poison' })[e.el] || 'physique'; else if (['fire', 'meteor', 'bomb'].includes(e.k)) el = 'feu'; else if (['ice', 'tornado'].includes(e.k) && (e.fx === 'ice' || e.k === 'ice')) el = 'givre'; else if (e.k === 'bolt') el = 'foudre'; else if (e.k === 'toxic') el = 'poison';
      if (d > 0) { S[el] += d; S.perdu += d; }
      if (e.k === 'frozen' && e.t === 0) { T.geles++; seen.add('givre'); } if (e.k === 'stunned' && e.t === 0) { T.etourdis++; seen.add('foudre'); } if (e.k === 'netted' && e.t === 0) T.filet++; if (el !== 'physique' && d > 0) seen.add(el); }
     for (const x of seen) C[x]++; } }
   const o = { victoires:+(100*wins/n).toFixed(0) + '%', vieMoy:+(S.perdu/n).toFixed(0), partPV:{}, combatsTouchesPar:{}, toursPerdus:{} };
   for (const k of ['feu', 'givre', 'foudre', 'poison', 'physique']) o.partPV[k] = +(100*S[k]/Math.max(1, S.perdu)).toFixed(1) + '%';
   for (const k in C) o.combatsTouchesPar[k] = +(100*C[k]/n).toFixed(0) + '%'; for (const k in T) o.toursPerdus[k] = +(T[k]/n).toFixed(2); O['niv' + L] = o; }
  return O; });
 console.log(JSON.stringify(res, null, 1).replace(/\n\s*/g, ' ')); console.log('erreurs', JSON.stringify(errs)); await br.close(); })();
