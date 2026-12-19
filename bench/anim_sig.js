// signature d'animation (k, fx, champs visuels) de chaque sort : quels sorts partagent la même animation ?
const { chromium } = require('playwright'); const fs = require('fs');
const RACE = process.env.RACE || 'humain';
(async () => { const br = await chromium.launch(); const pg = await br.newPage();
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 const res = await pg.evaluate(({ RACE }) => { window.__DEVP = 1; const out = {}; const ids = Object.keys(SK).filter(k => (typeof SPELL1 !== 'undefined' ? SPELL1[k] : 0) || (SK[k] && SK[k].k === 'Sort'));
  const seen = new Set(); let n = 0; const errs = [];
  for (const id of ids) { if (!SK[id]) continue; const race = (SK[id].race || 'humain'); if (RACE !== 'tous' && race !== RACE && !(RACE === 'humain' && !SK[id].race)) continue;
   try { Math.random = seeded(hash('s' + id)); const b = __B.player(40, 'hasard'); b.sk = b.sk.filter(k => !(SK[k] && SK[k].k === 'Sort')); b.sk.push(id); if (b.wp) b.wp[id] = 3; const r = makeRival(40, RACE === 'tous' ? 'humain' : RACE);
    let ev = null; for (let t = 0; t < 12 && !ev; t++) { Math.random = seeded(hash('e' + id + t)); const evs = simulate(b, r); ev = evs.find(e => e.a === 0 && e.k && !['melee','potion','end','combo','react','burn','tox','petdot','pet','stunned','frozen','held','netted','second','phoenix','steal','petbuff','need','smash','shadow','shout'].includes(e.k) && (e.id === id || e.sid === id || e.fn)); if (!ev) ev = evs.find(e => e.a === 0 && (e.id === id || e.sid === id)); }
    if (!ev) { out[id] = { none: 1 }; continue; }
    const sig = { k: ev.k, fx: ev.fx || '', c: ev.c || '', st: ev.st || '', kd: ev.kd || '', nm: ev.fn || '' }; out[id] = { n: SK[id].n, sig: ev.k + '|' + (ev.fx || '') + '|' + (ev.pk || '') + '|' + (ev.st || ''), keys: Object.keys(ev).join(',') }; n++; } catch (e) { errs.push(id + ':' + e.message); } }
  return { out, errs: errs.slice(0, 5), n }; }, { RACE });
 fs.writeFileSync('/tmp/anim_sig.json', JSON.stringify(res)); const g = {}; for (const [id, o] of Object.entries(res.out)) (g[o.sig || 'AUCUN'] ||= []).push(o.n || id);
 console.log('sorts', res.n, 'erreurs', res.errs); for (const [s, a] of Object.entries(g).sort((x, y) => y[1].length - x[1].length)) console.log(a.length, s, a.slice(0, 6).join(' / ')); await br.close(); })();
