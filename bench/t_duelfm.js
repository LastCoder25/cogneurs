const { chromium } = require('playwright');
const [,, L = '30', lives = '12', cfg = 'FMF.on=false;;FMF.on=true'] = process.argv;
(async () => { const br = await chromium.launch(); const pg = await br.newPage();
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 const res = await pg.evaluate(({ L, lives, cfg }) => { window.__DEVP = 1; const P = []; for (let v = 0; v < +lives; v++) { Math.random = seeded(hash('m' + v)); const m = __B.player(+L, 'sorts2'); Math.random = seeded(hash('g' + v)); const g = __B.player(+L, 'armes2'); P.push([m, g]); }
  const o = {}; for (const c of cfg.split(';;')) { (0, eval)(c); let mw = 0, n = 0; for (const [m, g] of P) for (let k = 0; k < 20; k++) { Math.random = seeded(hash('d' + n)); mw += simulate(m, g).at(-1).win === 0 ? 1 : 0; n++; } o[c] = +(100 * mw / n).toFixed(1); } return o; }, { L, lives, cfg });
 console.log(L, 'mage(sorts2) bat guerrier(armes2) :', JSON.stringify(res)); await br.close(); })();
