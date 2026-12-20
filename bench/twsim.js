// Traversée à deux : parties complètes sans écran (deux cogneurs « hasard » de niveau L, choix au hasard). node bench/twsim.js L N
//   env : RK=1,5,10 (rangs, défaut 1) ; TW='{...}' réglages TWM ; TWD='{"rf":0.06}' ; CLS='tank:rempart,heal:baton' (classes des deux joueurs, « - » = Libre) ; réseau coupé (seul file:// passe)
const { chromium } = require('playwright');
(async () => { const L = +process.argv[2] || 20, N = +process.argv[3] || 12, br = await chromium.launch(), pg = await br.newPage(), errs = [];
 pg.on('pageerror', e => errs.push(String(e))); await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1200); await pg.addScriptTag({ path:__dirname + '/lib.js' });
 if (process.env.CFG) await pg.evaluate(c => (0, eval)(c), process.env.CFG);
 const res = await pg.evaluate(async ([L, N, tw, td, RK, cls]) => { if (tw) Object.assign(TWM, tw); if (td) Object.assign(TWD, td); const outs = {}; for (const rk of RK) { const out = []; for (let k = 0; k < N; k++) { Math.random = seeded(hash('tws' + L + ':' + k)); const A = __B.player(L, 'hasard'), B = __B.player(L, 'hasard'); out.push(await twSim(A, B, 1000 + k*7919, rk, cls)); } outs[rk] = out; } return outs; }, [L, N, process.env.TW ? JSON.parse(process.env.TW) : null, process.env.TWD ? JSON.parse(process.env.TWD) : null, (process.env.RK || '1').split(',').map(Number), process.env.CLS ? process.env.CLS.split(',') : undefined]);
 for (const rk in res) { const r0 = res[rk], ok = r0.filter(r => r.why === 'win').length; console.log(`niv. ${L} rang ${rk} : ${ok}/${N} réussies (${Math.round(ok/N*100)} %), victoires ${(r0.reduce((a, r) => a + r.won, 0)/N).toFixed(1)}`, r0.some(r => /^err/.test(r.why)) ? r0.find(r => /^err/.test(r.why)).why : '', errs.slice(0, 3)); }
 await br.close(); })();
