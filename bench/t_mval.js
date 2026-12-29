const { chromium } = require('playwright');
const [,, L = '30', lives = '8', cfg = ''] = process.argv;
(async () => { const br = await chromium.launch(); const pg = await br.newPage(); const er = []; pg.on('pageerror', e => er.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 const res = await pg.evaluate(({ L, lives, cfg }) => { window.__DEVP = 1; if (cfg) (0, eval)(cfg); const MS = ['bond','ombre','filet','chaparde','rafale']; const isM = id => !!WT[id] || MS.includes(id); const isS = id => SPELL1.includes(id) && !isM(id);
  Math.random = seeded(hash('rv')); const R = []; for (let i = 0; i < 8; i++) R.push(makeRival(+L, 'humain'));
  const bases = []; for (let v = 0; v < +lives; v++) { Math.random = seeded(hash('g' + v)); const g = __B.player(+L, 'armes2'); const c = Object.assign(Object.create(Object.getPrototypeOf(g)), g); c.sk = g.sk.filter(x => !isM(x) && !isS(x)); c.sa = undefined; c.spA = undefined; bases.push([g, c]); }
  const wr = c => { let w = 0, n = 0; for (const rv of R) for (let t = 0; t < 4; t++) { Math.random = seeded(hash('d' + n)); w += simulate(c, rv).at(-1).win === 0 ? 1 : 0; n++; } return 100*w/n; };
  const base0 = bases.map(([g, c]) => wr(c)); const avg0 = base0.reduce((a, b) => a + b, 0)/base0.length;
  const martial = {}, spells = {};
  for (let i = 0; i < bases.length; i++) { const [g, c] = bases[i]; const cand = new Set([...g.sk.filter(isM)]); for (const id of cand) { if (WT[id] && typeof wtHas === 'function' && !wtHas(c, id)) continue; if (typeof actDormant === 'function' && actDormant(c, id)) continue; const x = Object.assign(Object.create(Object.getPrototypeOf(c)), c); x.sk = [...c.sk, id]; (martial[id] = martial[id] || []).push(wr(x) - base0[i]); }
   const sp = g.sk.filter(isS).slice(0, 6); for (const id of sp) { const x = Object.assign(Object.create(Object.getPrototypeOf(c)), c); x.sk = [...c.sk, id]; (spells[id] = spells[id] || []).push(wr(x) - base0[i]); } }
  const sum = o => Object.entries(o).map(([id, a]) => [ (SK[id] && SK[id].n) || id, a.length, +(a.reduce((s, v) => s + v, 0)/a.length).toFixed(1) ]).sort((p, q) => q[2] - p[2]);
  const mA = sum(martial), sA = sum(spells), mean = a => +(a.reduce((s, v) => s + v[2], 0)/Math.max(1, a.length)).toFixed(1);
  return { base:+avg0.toFixed(1), martialMean:mean(mA), nMartial:mA.length, spellMean:mean(sA), nSpell:sA.length, martial:mA.slice(0, 40), spells:sA }; }, { L, lives, cfg });
 console.log('niv', L, 'socle sans carte active :', res.base, '% | gain moyen martial', res.martialMean, '(', res.nMartial, 'cartes) | gain moyen sort', res.spellMean, '(', res.nSpell, ')'); console.log('MARTIAL :', res.martial.map(r => r.join(' ')).join(' | ')); console.log('SORTS :', res.spells.map(r => r.join(' ')).join(' | ')); console.log(er); await br.close(); })();
