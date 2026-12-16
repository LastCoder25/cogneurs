// Traversée à deux : parties complètes sans écran (deux cogneurs « hasard » de niveau L, choix au hasard). node bench/twsim.js L N
const { chromium } = require('playwright');
(async () => { const L = +process.argv[2] || 20, N = +process.argv[3] || 12, br = await chromium.launch(), pg = await br.newPage(), errs = [];
 pg.on('pageerror', e => errs.push(String(e))); await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1200); await pg.addScriptTag({ path:__dirname + '/lib.js' });
 const res = await pg.evaluate(async ([L, N, tw]) => { if (tw) Object.assign(TWM, tw); const out = []; for (let k = 0; k < N; k++) { Math.random = seeded(hash('tws' + L + ':' + k)); const A = __B.player(L, 'hasard'), B = __B.player(L, 'hasard'); out.push(await twSim(A, B, 1000 + k*7919)); } return out; }, [L, N, process.env.TW ? JSON.parse(process.env.TW) : null]);
 const fx = {}; for (const r of res) for (const k in (r.fx || {})) { fx[k] ||= [0, 0]; fx[k][0] += r.fx[k][0]; fx[k][1] += r.fx[k][1]; } console.log(JSON.stringify(fx)); const ok = res.filter(r => r.why === 'win').length, days = res.reduce((a, r) => a + r.d + (r.why === 'win' ? 1 : 0), 0)/N;
 console.log(`niv. ${L} : ${ok}/${N} réussies (${Math.round(ok/N*100)} %), jours moyens ${days.toFixed(2)}, victoires ${(res.reduce((a, r) => a + r.won, 0)/N).toFixed(1)}`, JSON.stringify(res.map(r => r.why + r.d)), errs.slice(0, 3));
 await br.close(); })();
