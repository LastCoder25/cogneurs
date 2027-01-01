// ÉTUDE stat d'attaque par arme : 4 builds purs (ancien/nouveau réglage Vitesse-coups, Agilité-précision) (Force/épée, Agilité/arc, Vitesse/dagues, Magie/bâton), interrupteur WSTAT éteint puis allumé ; victoires contre 8 rivaux bruts
const { chromium } = require('playwright'); const [,, L = '30', lives = '8'] = process.argv;
(async () => { const br = await chromium.launch(), pg = await br.newPage(), er = []; pg.on('pageerror', e => er.push(String(e))); await pg.route(/^(?!file:)/, r => r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:__dirname + '/lib.js' });
 const res = await pg.evaluate(({ L, lives }) => { Math.random = seeded(hash('rv')); const R = []; for (let i = 0; i < 8; i++) R.push(makeRival(+L, 'humain'));
  const B = { force:{ w:['epee'], s:{ str:0.55, hp:0.25, spd:0.1, agi:0.1 } }, agilite:{ w:['arc'], s:{ agi:0.5, spd:0.2, hp:0.3 } }, vitesse:{ w:['dague', 'dague2'], s:{ spd:0.5, agi:0.2, hp:0.3 } }, magie:{ w:['baton'], s:{ mag:0.55, hp:0.25, spd:0.1, agi:0.1 } } };
  const wr = c => { let w = 0, n = 0; for (const rv of R) for (let t = 0; t < 3; t++) { Math.random = seeded(hash('d' + n)); w += simulate(c, rv).at(-1).win === 0 ? 1 : 0; n++; } return 100*w/n; };
  const out = {}; for (const k in B) { out[k] = { off:[], on:[] }; for (let v = 0; v < +lives; v++) { Math.random = seeded(hash('g' + k + v)); const g = __B.player(+L, k === 'magie' ? 'sorts2' : 'armes2'); st.roster.length = 0; st.roster.push(g);
    g.sk = g.sk.filter(x => !isWpn(x)); for (const w of B[k].w) if (SK[w]) { g.sk.push(w); } g.wq = Object.assign({}, g.wq); for (const w of B[k].w) if (SK[w]) { g.wq[w] = 1; wSetIl(g, w, +L); }
    const T = stpTotal(g), p = {}; let n = 0; for (const s of STP.K) { p[s] = Math.round(T*(B[k].s[s] || 0)); n += p[s]; } p[Object.keys(B[k].s)[0]] += T - n; g.stp = p;
    for (const mode of ['off', 'on']) { Object.assign(WSTAT, mode === 'on' ? { sd:0.6, dc:0.004, dcm:0.45, pr:0.3, cr:0.5 } : { sd:1, dc:0, pr:0, cr:0 }); out[k][mode].push(wr(g)); } } }
  const avg = a => +(a.reduce((s, x) => s + x, 0)/a.length).toFixed(1); return Object.fromEntries(Object.entries(out).map(([k, v]) => [k, { off:avg(v.off), on:avg(v.on) }])); }, { L, lives });
 console.log('niv', L, JSON.stringify(res), er); await br.close(); })();
