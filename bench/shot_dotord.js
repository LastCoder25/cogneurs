// frise d'ordre du duel avec brûlure / poison / saignement (losanges colorés)
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(); const W = +process.env.W || 390; const pg = await br.newPage({ viewport:{ width:W, height:844 }, deviceScaleFactor:2 }); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:'/home/user/cogneurs/bench/lib.js' }); await pg.evaluate(() => { ovEl.hidden = true; }); await pg.waitForTimeout(800);
 const n = await pg.evaluate(() => { const A = __B.player(30, 'sorts2'), B = __B.player(30, 'hasard'); for (const id of ['feu', 'poison', 'meteore']) if (!A.sk.includes(id)) A.sk.push(id); let best = null; for (let s = 0; s < 40; s++) { Math.random = seeded(hash('d' + s)); const evs = simulate(A, B); const c = evs.filter(e => e.k === 'burn' || e.k === 'tox').length; if (!best || c > best.c) best = { c, s }; } Math.random = seeded(hash('d' + best.s)); window.__A = A; window.__B2 = B; fight(A, B).catch(() => {}); return best; });
 console.log(JSON.stringify(n)); let ok = 0; for (let t = 0; t < 14 && ok < 2; t++) { await pg.waitForTimeout(700); const h = await pg.evaluate(() => document.querySelectorAll('.ordc.dot').length); if (h) { ok++; await pg.screenshot({ path:'/tmp/dotord_' + W + '_' + ok + '.png' }); } }
 console.log('captures', ok, JSON.stringify(errs.slice(0, 3))); await br.close(); })();
