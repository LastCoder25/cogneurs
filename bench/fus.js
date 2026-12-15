// gain de victoires d'une FUSION : cogneur « hasard » à qui l'on donne les deux sorts sources (forme de base, niveau max), puis on fusionne (sans les conditions d'évolution)
const { chromium } = require('playwright'); const fs = require('fs');
const [,, L, lives, seed, out, cfg = ''] = process.argv;
(async () => { const br = await chromium.launch(); const pg = await br.newPage();
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 const res = await pg.evaluate(({ L, lives, seed, cfg }) => { window.__DEVP = 1; if (cfg) (0, eval)(cfg);
  Math.random = seeded(hash('r' + seed)); const R = []; for (let i = 0; i < 6; i++) R.push(makeRival(+L, 'humain'));
  const wr = (b, RR) => { let w = 0, n = 0; for (const r of RR) for (let k = 0; k < 8; k++) { Math.random = seeded(hash('a' + n)); w += simulate(b, r).at(-1).win === 0 ? 1 : 0; n++; } return w/n; };
  const o = {}; const rec = FUSR.filter(r => SK[r.a] && SK[r.b] && SK[r.id]);
  for (const r of rec) o[r.id] = { src:0, fus:0, n:0 };
  for (let v = 0; v < +lives; v++) { Math.random = seeded(hash('p' + v + seed)); const b0 = __B.player(+L, 'hasard');
   const RC = R.map(r => { Math.random = seeded(hash('c' + v)); return calibrate(b0, r, 0.5); }); const w0 = wr(b0, RC);
   for (const r of rec) { const c = JSON.parse(JSON.stringify(b0)); c.sk = c.sk.filter(k => k !== r.a && k !== r.b && (SK[k]||{}).evo !== r.a && (SK[k]||{}).evo !== r.b); c.lv = c.lv || {};
    for (const s of [r.a, r.b]) { c.sk.push(s); c.lv[s] = maxLv(s); if (c.wp) { c.wp = Object.assign({}, c.wp); delete c.wp[s]; } }
    const ws = wr(c, RC); const f = JSON.parse(JSON.stringify(c)); f.sk = f.sk.filter(k => k !== r.a && k !== r.b); f.sk.push(r.id); f.lv[r.id] = MAXLV; f.fus = { [r.id]:{ la:c.lv[r.a], lb:c.lv[r.b], sa:r.a, sb:r.b } };
    const wf = wr(f, RC); o[r.id].src += ws - w0; o[r.id].fus += wf - w0; o[r.id].n++; } }
  for (const id in o) o[id] = { sources:+(100*o[id].src/o[id].n).toFixed(1), fusion:+(100*o[id].fus/o[id].n).toFixed(1) }; return o; }, { L, lives, seed, cfg });
 fs.writeFileSync(out, JSON.stringify(res)); console.log(L, JSON.stringify(res)); await br.close(); })();
