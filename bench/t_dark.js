// une scène qui laisse G.dark > 0 : après l'action suivante le filet le rétablit
const { chromium } = require('playwright');
(async () => { const br = await chromium.launch(), pg = await br.newPage({ viewport:{ width:390, height:844 } }), er = []; pg.on('pageerror', e => er.push(String(e))); await pg.route(/^(?!file:)/, r => r.abort());
 await pg.goto('file:///home/user/cogneurs/index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path:'/home/user/cogneurs/bench/lib.js' }); await pg.evaluate(() => { ovEl.hidden = true; });
 const r = await pg.evaluate(async () => { const A = __B.player(30, 'hasard'), B = __B.player(30, 'hasard'); G.dark = 0.6; const p = fight(A, B); await new Promise(r => setTimeout(r, 4000)); const d = G.dark; speed = 3; try { skipNow = true; } catch (_) {} return { d }; });
 console.log(JSON.stringify(r), JSON.stringify(er)); await br.close(); })();
