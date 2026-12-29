const { chromium } = require('playwright');
const [,, L = '30', lives = '10', cfg = ''] = process.argv;
(async () => { const br = await chromium.launch(); const pg = await br.newPage(); const er = [];  pg.on('pageerror', e => er.push(String(e)));
 await pg.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
 await pg.goto('file://' + __dirname + '/../index.html'); await pg.waitForTimeout(1500); await pg.addScriptTag({ path: __dirname + '/lib.js' });
 const res = await pg.evaluate(({ L, lives, cfg }) => { if (cfg) (0, eval)(cfg); window.__DEVP = 1; const MS = new Set(['bond','ombre','filet','chaparde','rafale']); const isSp = id => (typeof SPELL1 !== 'undefined' && SPELL1.includes(id)) ; const P = [];
  for (let v = 0; v < +lives; v++) { Math.random = seeded(hash('m' + v)); const m = __B.player(+L, 'sorts2'); Math.random = seeded(hash('g' + v)); const g = __B.player(+L, 'armes2'); const c = Object.assign(Object.create(Object.getPrototypeOf(g)), g); const before = g.sk.length; c.sk = g.sk.filter(x => !isSp(x)); if (g.sa) c.sa = g.sa.filter(x => !isSp(x)); P.push([m, g, c, before - c.sk.length]); }
  let a = 0, b = 0, n = 0; const rm = []; for (const [m, g, c, k] of P) { rm.push(k); for (let t = 0; t < 20; t++) { Math.random = seeded(hash('d' + n)); a += simulate(m, g).at(-1).win === 0 ? 1 : 0; Math.random = seeded(hash('d' + n)); b += simulate(m, c).at(-1).win === 0 ? 1 : 0; n++; } }
  return { 'mage vs armes2 (avec ses sorts)':+(100*a/n).toFixed(1), 'mage vs guerrier PUR (sorts retirés)':+(100*b/n).toFixed(1), sortsRetires:rm }; }, { L, lives, cfg });
 console.log(L, JSON.stringify(res), er); await br.close(); })();
